import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { INITIAL_ASSETS, INITIAL_LOANS } from '../data/mockData';

// Helper for local YYYY-MM-DD format (avoids UTC timezone shift bug)
export const getTodayLocalDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Sync user profile & role to Supabase users table matching EXACT columns: id, name, email, role
export async function syncUserToDb(userData) {
  if (!userData) return userData;
  if (isSupabaseConfigured && supabase) {
    try {
      const userId = userData.sub || userData.email || userData.name.toLowerCase().replace(/\s+/g, '_');
      
      // Check if user already exists in Supabase users table to fetch DB assigned role
      const { data: existingUser } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .maybeSingle();

      const finalRole = existingUser?.role || userData.role || 'user';
      const updatedUserData = { ...userData, role: finalRole };

      // Exact columns matching user's Supabase users table schema: id, name, email, role
      const { error: upsertErr } = await supabase
        .from('users')
        .upsert(
          [
            {
              id: userId,
              name: userData.name,
              email: userData.email || '',
              role: finalRole,
            },
          ],
          { onConflict: 'id' }
        );

      if (upsertErr) {
        console.error('Supabase upsert user error:', upsertErr.message);
      } else {
        console.log('Successfully synced user to Supabase:', userId);
      }

      return updatedUserData;
    } catch (e) {
      console.warn('Supabase syncUser exception:', e);
    }
  }
  return userData;
}

// Fetch assets from Supabase or localStorage (with local merge resilience)
export async function getAssets() {
  const localSaved = localStorage.getItem('niskala_assets');
  let localAssets = null;
  try {
    localAssets = localSaved ? JSON.parse(localSaved) : null;
  } catch (e) {}

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        if (localAssets && Array.isArray(localAssets)) {
          const dbIds = new Set(data.map((item) => item.id));
          const localOnly = localAssets.filter((item) => !dbIds.has(item.id));
          const combined = [...data, ...localOnly];
          localStorage.setItem('niskala_assets', JSON.stringify(combined));
          return combined;
        }
        localStorage.setItem('niskala_assets', JSON.stringify(data));
        return data;
      }
    } catch (e) {
      console.warn('Supabase fetch error, using local data', e);
    }
  }

  return localAssets && localAssets.length > 0 ? localAssets : INITIAL_ASSETS;
}

// Fetch loans from Supabase or localStorage (with local merge resilience)
export async function getLoans() {
  const localSaved = localStorage.getItem('niskala_loans');
  let localLoans = null;
  try {
    localLoans = localSaved ? JSON.parse(localSaved) : null;
  } catch (e) {}

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('loans')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        const mappedData = data.map((l) => ({
          id: l.id,
          assetId: l.asset_id || l.assetId,
          borrowerName: l.borrower_name || l.borrowerName,
          borrowerEmail: l.borrower_email || l.borrowerEmail || l.user_email || '',
          borrowDate: l.borrow_date || l.borrowDate,
          expectedReturnDate: l.expected_return_date || l.expectedReturnDate || l.return_date,
          actualReturnDate: l.actual_return_date || l.actualReturnDate,
          purpose: l.purpose,
          status: l.status,
        }));

        if (localLoans && Array.isArray(localLoans)) {
          const dbIds = new Set(mappedData.map((item) => item.id));
          const localOnly = localLoans.filter((item) => !dbIds.has(item.id));
          const combined = [...mappedData, ...localOnly];
          localStorage.setItem('niskala_loans', JSON.stringify(combined));
          return combined;
        }
        localStorage.setItem('niskala_loans', JSON.stringify(mappedData));
        return mappedData;
      }
    } catch (e) {
      console.warn('Supabase fetch error, using local data', e);
    }
  }

  return localLoans && localLoans.length > 0 ? localLoans : INITIAL_LOANS;
}

// Add new asset to Supabase
export async function addAssetToDb(newAsset) {
  if (isSupabaseConfigured && supabase) {
    try {
      const payload = {
        id: newAsset.id,
        name: newAsset.name,
        asset_code: newAsset.asset_code,
        category: newAsset.category,
        condition: newAsset.condition,
        quantity: newAsset.quantity || 1,
        status: newAsset.status || 'available',
        image_url: newAsset.image_url,
      };

      let { error } = await supabase.from('assets').insert([payload]);

      // Fallback if quantity column does not exist in user's Supabase schema
      if (error && error.message && error.message.includes('quantity')) {
        delete payload.quantity;
        const retry = await supabase.from('assets').insert([payload]);
        error = retry.error;
      }

      if (error) console.error('Supabase addAsset error:', error.message || error);
    } catch (e) {
      console.error('Supabase addAsset exception:', e);
    }
  }
}

// Update existing asset in Supabase
export async function updateAssetInDb(updatedAsset) {
  if (isSupabaseConfigured && supabase) {
    try {
      const payload = {
        name: updatedAsset.name,
        asset_code: updatedAsset.asset_code,
        category: updatedAsset.category,
        condition: updatedAsset.condition,
        quantity: updatedAsset.quantity || 1,
        image_url: updatedAsset.image_url,
        status: updatedAsset.status,
      };

      let { error } = await supabase
        .from('assets')
        .update(payload)
        .eq('id', updatedAsset.id);

      if (error && error.message && error.message.includes('quantity')) {
        delete payload.quantity;
        const retry = await supabase
          .from('assets')
          .update(payload)
          .eq('id', updatedAsset.id);
        error = retry.error;
      }

      if (error) console.error('Supabase updateAsset error:', error.message || error);
    } catch (e) {
      console.error('Supabase updateAsset exception:', e);
    }
  }
}

// Delete asset from Supabase
export async function deleteAssetFromDb(assetId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('assets').delete().eq('id', assetId);
      if (error) console.error('Supabase deleteAsset error:', error);
    } catch (e) {
      console.error('Supabase deleteAsset exception:', e);
    }
  }
}

// Add new loan to Supabase & update asset status
export async function addLoanToDb(loanData) {
  if (isSupabaseConfigured && supabase) {
    try {
      // 1. Insert into loans table
      const { error: loanErr } = await supabase.from('loans').insert([
        {
          id: loanData.id,
          asset_id: loanData.assetId,
          borrower_name: loanData.borrowerName,
          borrow_date: loanData.borrowDate,
          expected_return_date: loanData.expectedReturnDate,
          purpose: loanData.purpose || '',
          status: 'active',
        },
      ]);

      if (loanErr) console.error('Supabase addLoan error:', loanErr);

      // 2. Update asset status in assets table
      const { error: assetErr } = await supabase
        .from('assets')
        .update({ status: 'borrowed' })
        .eq('id', loanData.assetId);

      if (assetErr) console.error('Supabase update asset error:', assetErr);
    } catch (e) {
      console.error('Supabase addLoan exception:', e);
    }
  }
}

// Return loan in Supabase & update asset status
export async function returnLoanInDb(loanId, assetId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const todayStr = getTodayLocalDate();

      // 1. Update loan status in loans table
      if (loanId) {
        await supabase
          .from('loans')
          .update({ status: 'returned', actual_return_date: todayStr })
          .eq('id', loanId);
      } else if (assetId) {
        await supabase
          .from('loans')
          .update({ status: 'returned', actual_return_date: todayStr })
          .eq('asset_id', assetId)
          .eq('status', 'active');
      }

      // 2. Update asset status to available in assets table
      if (assetId) {
        await supabase
          .from('assets')
          .update({ status: 'available' })
          .eq('id', assetId);
      }
    } catch (e) {
      console.error('Supabase returnLoan exception:', e);
    }
  }
}

