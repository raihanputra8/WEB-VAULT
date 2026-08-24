export const INITIAL_ASSETS = [
  {
    id: "ast-01",
    name: "Sony Alpha A7 IV Kit 28-70mm",
    asset_code: "CAM-001",
    category: "Camera",
    status: "available",
    quantity: 3,
    image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800",
    condition: "Kondisi normal, termasuk lensa kit 28-70mm"
  },
  {
    id: "ast-02",
    name: "MacBook Pro 16\" M3 Max 36GB",
    asset_code: "GDT-001",
    category: "Gadget",
    status: "available",
    quantity: 2,
    image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800",
    condition: "Performa 100%, lengkap charger MagSafe 140W"
  },
  {
    id: "ast-03",
    name: "Sennheiser HD 800 S Studio Headphone",
    asset_code: "AUD-001",
    category: "Audio",
    status: "available",
    quantity: 2,
    image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800",
    condition: "Kabel original 6.3mm & 4.4mm balanced"
  },
  {
    id: "ast-04",
    name: "Sony FX3 Cinema Camera Body",
    asset_code: "CAM-002",
    category: "Camera",
    status: "available",
    quantity: 1,
    image_url: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&q=80&w=800",
    condition: "Includes XLR Top Handle & 2x Tough SD 128GB"
  },
  {
    id: "ast-05",
    name: "iPad Pro 12.9\" M2 256GB + Apple Pencil",
    asset_code: "GDT-002",
    category: "Gadget",
    status: "available",
    quantity: 4,
    image_url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=800",
    condition: "Layar mulus + Magic Keyboard matte black"
  },
  {
    id: "ast-06",
    name: "Shure SM7B Vocal Dynamic Mic",
    asset_code: "AUD-002",
    category: "Audio",
    status: "available",
    quantity: 3,
    image_url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=800",
    condition: "Bonus Cloudlifter CL-1 Mic Activator"
  }
];

export const INITIAL_LOANS = [
  {
    id: "loan-101",
    assetId: "ast-03",
    borrowerName: "Budi Santoso",
    borrowerEmail: "budi@niskalaasia.com",
    borrowDate: "2026-08-15",
    expectedReturnDate: "2026-08-25",
    purpose: "Recording podcast episode #12",
    status: "active"
  }
];
