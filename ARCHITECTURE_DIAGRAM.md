# VIN-to-Parts Linking System - Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     AUTOPARS HUB - VIN TO PARTS                 │
│                          LINKING SYSTEM                          │
└─────────────────────────────────────────────────────────────────┘

                            ┌──────────────────┐
                            │   USER INPUT     │
                            │  (VIN Number)    │
                            └────────┬─────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND LAYER (Browser)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  find-parts.html                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Option 1: Search by VIN                                  │  │
│  │ ┌────────────────────────────────────┐                  │  │
│  │ │ VIN Input: [ABPCB48VTWJ96DBE] [Search] │             │  │
│  │ └────────────────────────────────────┘                  │  │
│  │                                                          │  │
│  │ Option 2: Select Vehicle Details                       │  │
│  │ Brand [ ] Model [ ] Year [ ] Engine [ ]               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                     │
│                             ▼                                     │
│  app.js - Main Logic                                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ identifyVehicle()                                         │  │
│  │    └─ lookupVehicleByVin(vin)                           │  │
│  │       ├─ Check vinDatabaseLocal[vin]                   │  │
│  │       ├─ Try fuzzy matching                            │  │
│  │       └─ Fall back to server API                       │  │
│  │                                                          │  │
│  │ displayVehicleInfo(brand, model, year, engine)        │  │
│  │    ├─ Update form fields                              │  │
│  │    ├─ Show vehicleInfo card                           │  │
│  │    ├─ ⭐ UPDATE partsHeaderInfo ⭐                    │  │
│  │    │  partsHeaderInfo.innerHTML =                     │  │
│  │    │  "Showing OEM parts for [year] [brand] [model]" │  │
│  │    ├─ Make partsSection visible                       │  │
│  │    └─ Call loadParts()                                │  │
│  │                                                          │  │
│  │ loadParts()                                            │  │
│  │    ├─ Get parts from partsDatabase                   │  │
│  │    ├─ Apply category filter                          │  │
│  │    └─ Render parts table                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                     │
└─────────────────────────────┼─────────────────────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │  CLIENT DATABASES │
                    └───────────────────┘
                              │
        ┌─────────────────────┼──────────────────────┐
        │                     │                      │
        ▼                     ▼                      ▼
    vinDatabaseLocal   vehicleDatabase       partsDatabase
    (10 VINs)          (6 brands × 13       (200+ parts
    ABPCB48VT...       models)              31+ configs)
    TN09AB1234...
    JTDBT923...
    etc.
```

---

## Data Flow: From VIN to Parts Display

```
STEP 1: USER ENTERS VIN
┌─────────────────────────────────┐
│ User types: ABPCB48VTWJ96DBE    │
│ Clicks: Search by VIN           │
└────────────┬────────────────────┘
             │
             ▼
STEP 2: IDENTIFY VEHICLE
┌──────────────────────────────────────────────┐
│ identifyVehicle()                            │
│  └─ identifyVehicle(useManualInput=false)   │
│     └─ lookupVehicleByVin(vin)              │
└────────────┬─────────────────────────────────┘
             │
             ▼
STEP 3: LOOKUP VIN IN DATABASE
┌──────────────────────────────────────────────┐
│ lookupVehicleByVin("ABPCB48VTWJ96DBE")      │
│                                               │
│ 1. Check: vinDatabaseLocal[vin]             │
│    Result: ✅ FOUND!                        │
│    {                                         │
│      brand: "Maruti Suzuki",                │
│      model: "Swift",                        │
│      year: "2020",                          │
│      engine: "1.2L Petrol"                  │
│    }                                         │
└────────────┬─────────────────────────────────┘
             │
             ▼
STEP 4: DISPLAY VEHICLE INFO
┌──────────────────────────────────────────────┐
│ displayVehicleInfo(                          │
│   "Maruti Suzuki", "Swift", "2020", "1.2L"  │
│ )                                            │
│                                               │
│ ✓ Set brandSelect.value = "Maruti Suzuki"  │
│ ✓ Set modelSelect.value = "Swift"          │
│ ✓ Set yearSelect.value = "2020"            │
│ ✓ Set engineSelect.value = "1.2L Petrol"   │
│                                               │
│ ✓ Show vehicleInfo card with details:      │
│   🏭 Brand: Maruti Suzuki                   │
│   🚗 Model: Swift                           │
│   📅 Year: 2020                             │
│   ⚙️ Engine: 1.2L Petrol                   │
│   ✅ Compatible parts shown below           │
└────────────┬─────────────────────────────────┘
             │
             ▼
STEP 5: ⭐ UPDATE PARTS HEADER (THE LINKING) ⭐
┌──────────────────────────────────────────────┐
│ BEFORE:                                       │
│ partsHeaderInfo.innerHTML =                  │
│ "Showing genuine OEM parts compatible with  │
│  your vehicle"                               │
│                                               │
│ AFTER:                                       │
│ partsHeaderInfo.innerHTML =                  │
│ `Showing genuine OEM parts for              │
│  ${year} ${brand} ${model} (${engine})`     │
│                                               │
│ RESULT:                                      │
│ "Showing genuine OEM parts for              │
│  2020 Maruti Suzuki Swift (1.2L Petrol)"    │
│                                               │
│ ✅ Now clearly shows WHICH VEHICLE!         │
└────────────┬─────────────────────────────────┘
             │
             ▼
STEP 6: MAKE PARTS SECTION VISIBLE
┌──────────────────────────────────────────────┐
│ partsSection.style.display = "block"        │
│ (was: "none" before search)                 │
│                                               │
│ Now visible: Compatible Parts section       │
└────────────┬─────────────────────────────────┘
             │
             ▼
STEP 7: LOAD & DISPLAY PARTS
┌──────────────────────────────────────────────┐
│ loadParts()                                  │
│                                               │
│ parts = partsDatabase                       │
│   ["Maruti Suzuki"]                         │
│   ["Swift"]                                  │
│   ["2020"]                                   │
│   ["1.2L Petrol"]                           │
│                                               │
│ Result: [                                    │
│   { partNo: "MS-SW-AF-01", name: "Air      │
│     Filter", category: "filters", reason:   │
│     "Improves engine air intake", price:    │
│     450, match: 98 },                       │
│   { partNo: "MS-SW-BP-02", name: "Brake    │
│     Pads", ... },                           │
│   ... (8 more parts)                        │
│ ]                                            │
│                                               │
│ Display in HTML table:                      │
│ ┌──────────────────────────────────────┐   │
│ │ Part No  │ Name      │ Price │ Match │   │
│ ├──────────────────────────────────────┤   │
│ │MS-SW-01  │Air Filter │₹450  │98%    │   │
│ │MS-SW-02  │Brake Pads │₹1200 │95%    │   │
│ │... (8 more) ...                       │   │
│ └──────────────────────────────────────┘   │
└──────────────────────────────────────────────┘

FINAL RESULT: ✅ Complete VIN-to-Parts Linking
┌──────────────────────────────────────────────┐
│          🚗 VEHICLE IDENTIFIED               │
│  Maruti Suzuki Swift 2020 (1.2L Petrol)    │
│          ✅ Compatible parts below          │
│                                               │
│  🔧 COMPATIBLE PARTS FOR YOUR VEHICLE       │
│  Showing genuine OEM parts for 2020         │
│  Maruti Suzuki Swift (1.2L Petrol) ⭐      │
│                                               │
│  ✅ 100% Genuine Parts | 📦 Free Delivery  │
│                                               │
│  Parts Table with 10 OEM parts              │
│  showing: Part No, Name, Why, Price, Match% │
└──────────────────────────────────────────────┘
```

---

## Database Relationships

```
vinDatabaseLocal[VIN]
    │
    ├─ VIN: "ABPCB48VTWJ96DBE"
    └─ {
        brand: "Maruti Suzuki"  ─────┐
        model: "Swift"          ──┐   │
        year: "2020"           ──┼─┐ │
        engine: "1.2L Petrol"  ──┼─┼─┤
      }                            │ │ │
                                   │ │ │
                                   ▼ ▼ ▼
                   partsDatabase["Maruti Suzuki"]["Swift"]["2020"]["1.2L Petrol"]
                   │
                   └─ [
                       { partNo: "MS-SW-AF-01", name: "Air Filter", ... },
                       { partNo: "MS-SW-BP-02", name: "Brake Pads", ... },
                       { partNo: "MS-SW-SP-03", name: "Spark Plugs", ... },
                       ... (7 more)
                     ]
```

---

## Visual Component Lifecycle

```
┌─ BEFORE VIN SEARCH ──────────────────────┐
│                                           │
│ ┌─ Find Parts Page ──────────────────┐  │
│ │                                     │  │
│ │ Option 1: Search by VIN            │  │
│ │ [VIN Input______] [Search Button]  │  │
│ │                                     │  │
│ │ Option 2: Select Vehicle Details   │  │
│ │ Brand [ ] Model [ ] Year [ ]       │  │
│ │                                     │  │
│ │ vehicleInfo: HIDDEN (display:none) │  │
│ │ partsSection: HIDDEN (display:none)│  │
│ │                                     │  │
│ └─────────────────────────────────────┘  │
│                                           │
└───────────────────────────────────────────┘
           ▼
      [User searches by VIN]
           ▼
┌─ AFTER VIN SEARCH ───────────────────────┐
│                                           │
│ ┌─ Vehicle Identified (VISIBLE) ─────┐  │
│ │ 🚗 Vehicle Identified              │  │
│ │ Brand: Maruti Suzuki               │  │
│ │ Model: Swift | Year: 2020          │  │
│ │ Engine: 1.2L Petrol                │  │
│ │ ✅ Parts shown below               │  │
│ └─────────────────────────────────────┘  │
│                                           │
│ ┌─ Compatible Parts (VISIBLE) ───────┐  │
│ │ 🔧 Compatible Parts for Vehicle    │  │
│ │ ⭐ Showing OEM parts for 2020      │  │
│ │    Maruti Suzuki Swift (1.2L Pet)  │  │
│ │                                     │  │
│ │ Category: [All Categories ▼]       │  │
│ │                                     │  │
│ │ ┌─ Parts Table ─────────────────┐ │  │
│ │ │ Part│Name│Price│Match         │ │  │
│ │ ├──────────────────────────────┤ │  │
│ │ │MS-01│Air │₹450 │98%         │ │  │
│ │ │MS-02│Brk │₹1200│95%         │ │  │
│ │ │... (8 more)                  │ │  │
│ │ └──────────────────────────────┘ │  │
│ │                                     │  │
│ │ ✅ Genuine Parts | 📦 Free Delivery│  │
│ └─────────────────────────────────────┘  │
│                                           │
└───────────────────────────────────────────┘
```

---

## Function Call Stack

```
identifyVehicle()
│
├─ vinValue = document.getElementById("vinInput").value
│
└─ lookupVehicleByVin(vinValue)
   │
   ├─ vinDatabaseLocal[vin] ? 
   │  └─ YES: Extract { brand, model, year, engine }
   │
   └─ displayVehicleInfo(brand, model, year, engine)
      │
      ├─ Update form fields
      │  ├─ brandSelect.value = brand
      │  ├─ modelSelect.value = model
      │  ├─ yearSelect.value = year
      │  └─ engineSelect.value = engine
      │
      ├─ Show vehicleInfo card
      │  └─ vehicleInfo.style.display = "block"
      │
      ├─ Show partsSection
      │  └─ partsSection.style.display = "block"
      │
      ├─ ⭐ UPDATE PARTS HEADER ⭐
      │  └─ partsHeaderInfo.innerHTML = 
      │     `Showing genuine OEM parts for ${year} ${brand} ${model} (${engine})`
      │
      └─ setTimeout(() => loadParts(), 100)
         │
         └─ loadParts()
            │
            ├─ parts = partsDatabase[brand][model][year][engine]
            ├─ category = categorySelect.value
            ├─ filteredParts = category ? filter : all
            │
            └─ Render parts table in HTML
```

---

## Integration Points

```
┌────────────────────────────────────────────────────┐
│              HTML INTEGRATION POINTS               │
├────────────────────────────────────────────────────┤
│                                                    │
│ 1. VIN Input                                      │
│    └─ <input id="vinInput">                       │
│       └─ onclick="identifyVehicle()"              │
│                                                    │
│ 2. Vehicle Info Display                           │
│    └─ <div id="vehicleInfo">                      │
│       └─ Dynamically populated by JavaScript      │
│                                                    │
│ 3. Parts Section Header ⭐ (THE LINKING)         │
│    └─ <p id="partsHeaderInfo">                    │
│       └─ Updated by: partsHeaderInfo.innerHTML    │
│          = `Showing OEM parts for...`             │
│                                                    │
│ 4. Parts Table                                    │
│    └─ <tbody id="partsTable">                     │
│       └─ Dynamically populated by loadParts()     │
│                                                    │
│ 5. Category Filter                                │
│    └─ <select id="categorySelect">                │
│       └─ onchange="loadParts()"                   │
│                                                    │
└────────────────────────────────────────────────────┘
```

---

## Summary: Complete VIN-to-Parts Architecture

```
USER INPUT (VIN)
    ↓
LOOKUP ENGINE (3-tier matching)
    ├─ Exact match
    ├─ Fuzzy match
    └─ Server API
    ↓
VEHICLE FOUND
    ↓
DISPLAY VEHICLE INFO + UPDATE PARTS HEADER ⭐
    ├─ Show vehicle details
    ├─ "Showing OEM parts for [Year] [Brand] [Model] ([Engine])"
    └─ Make parts section visible
    ↓
LOAD PARTS FROM DATABASE
    ├─ partsDatabase[brand][model][year][engine]
    ├─ Apply category filter
    └─ Render in HTML table
    ↓
DISPLAY TO USER
    ├─ Vehicle confirmed
    ├─ Parts header shows which vehicle
    ├─ 10+ compatible OEM parts displayed
    └─ User can filter by category
```

**✅ Complete VIN-to-Parts Linking System Implemented!**
