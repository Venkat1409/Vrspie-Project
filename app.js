// ================= VIN DATABASE (Client-side fallback) =================
const vinDatabaseLocal = {
  "MA3EJKD1S00123456": { brand: "Maruti Suzuki", model: "Swift", year: "2020", engine: "1.2L Petrol", generation: "3rd Gen" },
  "TN09AB1234": { brand: "Hyundai", model: "Creta", year: "2021", engine: "1.5L Petrol", generation: "1st Gen Facelift" },
  "XZYI6OIMQ1DR8W5EV": { brand: "Hyundai", model: "Creta", year: "2022", engine: "1.4L Turbo Petrol", generation: "" },
  "46YBFMWTJGG4NEHM3": { brand: "Tata", model: "Nexon", year: "2020", engine: "1.2L Petrol", generation: "" },
  "GRFJ34J4Y00F3HWG2": { brand: "Tata", model: "Punch", year: "2022", engine: "1.2L Petrol", generation: "" },
  "1UTYKRIGQQL9WFN93": { brand: "Maruti Suzuki", model: "Swift", year: "2021", engine: "1.2L Petrol", generation: "" },
  "RQ3SGL7O0J2K8S6AP": { brand: "Hyundai", model: "i20", year: "2022", engine: "1.0L Turbo Petrol", generation: "" },
  "ABPCB48VTWJ96DBE": { brand: "Maruti Suzuki", model: "Swift", year: "2020", engine: "1.2L Petrol", generation: "3rd Gen" },
  "JTDBT923905117234": { brand: "Mahindra", model: "XUV700", year: "2021", engine: "2.0L Petrol", generation: "2nd Gen" },
  "XZANR4WR1AJ234567": { brand: "Tata", model: "Nexon", year: "2021", engine: "1.2L Petrol", generation: "1st Gen Facelift" }
};

// ================= VEHICLE DATABASE =================
const vehicleDatabase = {
  "Maruti Suzuki": {
    "Swift": {
      "2020": ["1.2L Petrol", "1.3L Diesel"],
      "2021": ["1.2L Petrol"],
      "2022": ["1.2L Petrol", "CNG"]
    },
    "Baleno": {
      "2021": ["1.2L Petrol"],
      "2022": ["1.2L Petrol", "CNG"]
    }
  },

  "Hyundai": {
    "i20": {
      "2020": ["1.2L Petrol", "1.5L Diesel"],
      "2021": ["1.2L Petrol"],
      "2022": ["1.0L Turbo Petrol"]
    },
    "Creta": {
      "2021": ["1.5L Petrol", "1.5L Diesel"],
      "2022": ["1.4L Turbo Petrol"]
    }
  },

  "Tata": {
    "Nexon": {
      "2020": ["1.2L Petrol", "1.5L Diesel"],
      "2021": ["EV", "1.2L Petrol"],
      "2022": ["EV Max"]
    },
    "Punch": {
      "2022": ["1.2L Petrol"]
    }
  },

  "Mahindra": {
    "XUV700": {
      "2021": ["2.0L Petrol", "2.2L Diesel"],
      "2022": ["2.2L AWD Diesel"]
    },
    "Thar": {
      "2020": ["2.0L Petrol", "2.2L Diesel"],
      "2022": ["4x4 Diesel"]
    }
  },

  "Kia": {
    "Seltos": {
      "2020": ["1.5L Petrol", "1.5L Diesel"],
      "2022": ["1.4L Turbo Petrol"]
    },
    "Sonet": {
      "2021": ["1.2L Petrol", "1.5L Diesel"]
    }
  }
};

function loadBrandModelData() {
  const brandSelect = document.getElementById("brandSelect");
  const modelSelect = document.getElementById("modelSelect");
  const yearSelect = document.getElementById("yearSelect");
  const engineSelect = document.getElementById("engineSelect");

  // Load Brands
  brandSelect.innerHTML = `<option value="">Select Brand</option>`;
  Object.keys(vehicleDatabase).forEach(brand => {
    brandSelect.innerHTML += `<option value="${brand}">${brand}</option>`;
  });

  // Brand change
  brandSelect.onchange = () => {
    modelSelect.innerHTML = `<option value="">Select Model</option>`;
    yearSelect.innerHTML = `<option value="">Select Year</option>`;
    engineSelect.innerHTML = `<option value="">Select Engine</option>`;

    const models = vehicleDatabase[brandSelect.value];
    if (!models) return;

    Object.keys(models).forEach(model => {
      modelSelect.innerHTML += `<option value="${model}">${model}</option>`;
    });
  };

  // Model change
  modelSelect.onchange = () => {
    yearSelect.innerHTML = `<option value="">Select Year</option>`;
    engineSelect.innerHTML = `<option value="">Select Engine</option>`;

    const years = vehicleDatabase[brandSelect.value]?.[modelSelect.value];
    if (!years) return;

    Object.keys(years).forEach(year => {
      yearSelect.innerHTML += `<option value="${year}">${year}</option>`;
    });
  };

  // Year change
  yearSelect.onchange = () => {
    engineSelect.innerHTML = `<option value="">Select Engine</option>`;

    const engines =
      vehicleDatabase[brandSelect.value]?.[modelSelect.value]?.[yearSelect.value];
    if (!engines) return;

    engines.forEach(engine => {
      engineSelect.innerHTML += `<option value="${engine}">${engine}</option>`;
    });
  };
}

function identifyVehicle(useManualInput = false) {
  const vinInput = document.getElementById("vinInput");
  const vinValue = vinInput.value.trim().toUpperCase();
  
  // If VIN is provided and not using manual input, lookup by VIN
  if (vinValue && !useManualInput) {
    lookupVehicleByVin(vinValue);
    return;
  }
  
  // Otherwise use manual selection
  const brandSelect = document.getElementById("brandSelect");
  const modelSelect = document.getElementById("modelSelect");
  const yearSelect = document.getElementById("yearSelect");
  const engineSelect = document.getElementById("engineSelect");
  
  const brand = brandSelect.value;
  const model = modelSelect.value;
  const year = yearSelect.value;
  const engine = engineSelect.value;

  if (!brand || !model || !year || !engine) {
    alert("⚠️ Please select all vehicle details or enter a VIN number");
    return;
  }

  displayVehicleInfo(brand, model, year, engine);
}

// Function to lookup vehicle by VIN from the server or local database
async function lookupVehicleByVin(vin) {
  try {
    console.log('🔍 Looking up VIN:', vin);
    
    // First, try exact match in local database
    if (vinDatabaseLocal[vin]) {
      console.log('✅ Vehicle found (exact match):', vinDatabaseLocal[vin]);
      const vehicle = vinDatabaseLocal[vin];
      displayVehicleInfo(
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        vehicle.engine
      );
      return;
    }
    
    // Try fuzzy matching in local database
    const match = fuzzyMatchVIN(vin, vinDatabaseLocal);
    if (match) {
      console.log('✅ Vehicle found (fuzzy match):', match.vehicle);
      displayVehicleInfo(
        match.vehicle.brand,
        match.vehicle.model,
        match.vehicle.year,
        match.vehicle.engine
      );
      return;
    }
    
    // If local database has no match, try server API (if available)
    const apiUrl = '/api/vin-lookup';
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ vin: vin })
    });
    
    const data = await response.json();
    
    if (data.vehicle) {
      console.log('✅ Vehicle found (server):', data.vehicle);
      const vehicle = data.vehicle;
      displayVehicleInfo(
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        vehicle.engine
      );
    } else {
      alert('❌ VIN not found in our database. Please enter vehicle details manually.');
      document.getElementById("vehicleInfo").style.display = "none";
    }
  } catch (error) {
    console.warn('⚠️ Server API not available, using local database only');
    
    // If server is not available and no local match, show error
    const match = fuzzyMatchVIN(vin, vinDatabaseLocal);
    if (!match) {
      alert('❌ VIN not found in our database. Please enter vehicle details manually.');
      document.getElementById("vehicleInfo").style.display = "none";
    }
  }
}

// Fuzzy matching algorithm for VIN lookup
function fuzzyMatchVIN(searchVin, database) {
  const searchUpper = searchVin.toUpperCase();
  let bestMatch = null;
  let bestScore = 0;
  
  for (const [vin, vehicle] of Object.entries(database)) {
    const score = calculateSimilarity(searchUpper, vin);
    if (score > bestScore && score > 0.6) { // 60% match threshold
      bestScore = score;
      bestMatch = { vin, vehicle };
    }
  }
  
  return bestMatch;
}

// Calculate similarity score between two strings
function calculateSimilarity(str1, str2) {
  const maxLen = Math.max(str1.length, str2.length);
  const distance = levenshteinDistance(str1, str2);
  return 1 - (distance / maxLen);
}

// Levenshtein distance algorithm for fuzzy matching
function levenshteinDistance(str1, str2) {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

// Function to display vehicle information
function displayVehicleInfo(brand, model, year, engine) {
  // First, update form fields for consistency (BEFORE calling loadParts)
  const brandSelect = document.getElementById("brandSelect");
  const modelSelect = document.getElementById("modelSelect");
  const yearSelect = document.getElementById("yearSelect");
  const engineSelect = document.getElementById("engineSelect");
  const categorySelect = document.getElementById("categorySelect");
  
  brandSelect.value = brand;
  modelSelect.value = model;
  yearSelect.value = year;
  engineSelect.value = engine;
  categorySelect.value = ""; // Reset category filter to show all parts
  
  // Display vehicle info with better styling
  const vehicleInfoDiv = document.getElementById("vehicleInfo");
  vehicleInfoDiv.style.display = "block";
  vehicleInfoDiv.innerHTML = `
    <h3>🚗 Vehicle Identified</h3>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
      <p><b>🏭 Brand:</b> ${brand}</p>
      <p><b>🚗 Model:</b> ${model}</p>
      <p><b>📅 Year:</b> ${year}</p>
      <p><b>⚙️ Engine:</b> ${engine}</p>
    </div>
    <p style="color: #4CAF50; font-weight: 600;">✅ Compatible parts for this vehicle are shown below</p>
  `;
  
  // Show parts section with linked header
  const partsSection = document.getElementById("partsSection");
  partsSection.style.display = "block";
  
  // Update parts header to show which vehicle
  const partsHeaderInfo = document.getElementById("partsHeaderInfo");
  partsHeaderInfo.innerHTML = `
    <span style="color: #2196F3; font-weight: 600;">Showing genuine OEM parts for ${year} ${brand} ${model} (${engine})</span>
  `;
  
  categorySelect.disabled = false;
  document.getElementById("symptomSelect").disabled = true;
  
  // Load and display parts for this vehicle
  setTimeout(() => {
    console.log('⏱️ Loading parts after delay...');
    loadParts();
  }, 100);
}

const partsDatabase = {
  "Maruti Suzuki": {
    "Swift": {
      "2020": {
        "1.2L Petrol": [
          { partNo: "MS-SW-AF-01", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 450, match: 98 },
          { partNo: "MS-SW-BP-02", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1200, match: 95 },
          { partNo: "MS-SW-SP-03", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 350, match: 96 },
          { partNo: "MS-SW-OL-04", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 800, match: 99 },
          { partNo: "MS-SW-TB-05", name: "Engine Oil Filter", category: "filters", reason: "Removes oil impurities", price: 250, match: 98 },
          { partNo: "MS-SW-BA-06", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3500, match: 94 },
          { partNo: "MS-SW-WI-07", name: "Windshield Wipers", category: "accessories", reason: "Visibility", price: 400, match: 92 },
          { partNo: "MS-SW-CP-08", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 600, match: 97 },
          { partNo: "MS-SW-CP-09", name: "Clutch Plate", category: "engine", reason: "Manual transmission", price: 2800, match: 93 },
          { partNo: "MS-SW-RC-10", name: "Radiator Cap", category: "cooling", reason: "Cooling system", price: 300, match: 88 }
        ],
        "1.3L Diesel": [
          { partNo: "MS-SW-AF-D01", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 550, match: 98 },
          { partNo: "MS-SW-DF-D02", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 800, match: 99 },
          { partNo: "MS-SW-BP-D03", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1400, match: 95 },
          { partNo: "MS-SW-OL-D04", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1000, match: 99 },
          { partNo: "MS-SW-BA-D05", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4000, match: 94 },
          { partNo: "MS-SW-IC-D06", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3200, match: 92 },
          { partNo: "MS-SW-RC-D07", name: "Radiator", category: "cooling", reason: "Engine cooling", price: 4500, match: 91 },
          { partNo: "MS-SW-CP-D08", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 700, match: 97 }
        ]
      },
      "2021": {
        "1.2L Petrol": [
          { partNo: "MS-SW-AF-21P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 450, match: 98 },
          { partNo: "MS-SW-BP-21P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1200, match: 95 },
          { partNo: "MS-SW-SP-21P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 350, match: 96 },
          { partNo: "MS-SW-OL-21P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 800, match: 99 },
          { partNo: "MS-SW-BA-21P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3500, match: 94 },
          { partNo: "MS-SW-SA-21P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2000, match: 93 },
          { partNo: "MS-SW-AC-21P", name: "AC Condenser", category: "cooling", reason: "Air conditioning", price: 3000, match: 90 },
          { partNo: "MS-SW-WB-21P", name: "Brake Fluid", category: "brakes", reason: "Braking system", price: 400, match: 96 }
        ]
      },
      "2022": {
        "1.2L Petrol": [
          { partNo: "MS-SW-AF-22P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "MS-SW-BP-22P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "MS-SW-OL-22P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 850, match: 99 },
          { partNo: "MS-SW-BA-22P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3800, match: 94 },
          { partNo: "MS-SW-SA-22P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2100, match: 93 },
          { partNo: "MS-SW-CP-22P", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 650, match: 97 },
          { partNo: "MS-SW-RC-22P", name: "Radiator", category: "cooling", reason: "Engine cooling", price: 4200, match: 90 }
        ],
        "CNG": [
          { partNo: "MS-SW-AF-22C", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "MS-SW-BP-22C", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "MS-SW-IC-22C", name: "CNG Injector", category: "engine", reason: "Gas injection", price: 2500, match: 94 },
          { partNo: "MS-SW-GR-22C", name: "Gas Regulator", category: "engine", reason: "Gas pressure control", price: 3000, match: 95 },
          { partNo: "MS-SW-CB-22C", name: "CNG Cylinder Valve", category: "engine", reason: "Gas cylinder control", price: 2200, match: 93 },
          { partNo: "MS-SW-OL-22C", name: "Engine Oil (CNG)", category: "engine", reason: "Lubrication", price: 900, match: 99 }
        ]
      }
    },
    "Baleno": {
      "2021": {
        "1.2L Petrol": [
          { partNo: "MS-BA-AF-21", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 450, match: 98 },
          { partNo: "MS-BA-BP-21", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1200, match: 95 },
          { partNo: "MS-BA-SP-21", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 350, match: 96 },
          { partNo: "MS-BA-OL-21", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 800, match: 99 },
          { partNo: "MS-BA-BA-21", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3500, match: 94 },
          { partNo: "MS-BA-SC-21", name: "Steering Control Module", category: "electrical", reason: "Steering assist", price: 4500, match: 88 },
          { partNo: "MS-BA-SA-21", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2100, match: 93 },
          { partNo: "MS-BA-WI-21", name: "Windshield Wipers", category: "accessories", reason: "Visibility", price: 450, match: 92 }
        ]
      },
      "2022": {
        "1.2L Petrol": [
          { partNo: "MS-BA-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "MS-BA-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "MS-BA-OL-22", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 850, match: 99 },
          { partNo: "MS-BA-BA-22", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3800, match: 94 },
          { partNo: "MS-BA-SA-22", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2200, match: 93 },
          { partNo: "MS-BA-CP-22", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 650, match: 97 }
        ],
        "CNG": [
          { partNo: "MS-BA-AF-22C", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "MS-BA-BP-22C", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "MS-BA-IC-22C", name: "CNG Injector", category: "engine", reason: "Gas injection", price: 2500, match: 94 },
          { partNo: "MS-BA-GR-22C", name: "Gas Regulator", category: "engine", reason: "Gas pressure control", price: 3000, match: 95 },
          { partNo: "MS-BA-OL-22C", name: "Engine Oil (CNG)", category: "engine", reason: "Lubrication", price: 900, match: 99 }
        ]
      }
    }
  },

  "Hyundai": {
    "i20": {
      "2020": {
        "1.2L Petrol": [
          { partNo: "HY-I20-AF-20P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "HY-I20-BP-20P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "HY-I20-OL-20P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 900, match: 99 },
          { partNo: "HY-I20-SP-20P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 400, match: 96 },
          { partNo: "HY-I20-BA-20P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3800, match: 94 },
          { partNo: "HY-I20-SA-20P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2300, match: 93 },
          { partNo: "HY-I20-AC-20P", name: "AC Condenser", category: "cooling", reason: "Air conditioning", price: 3200, match: 90 }
        ],
        "1.5L Diesel": [
          { partNo: "HY-I20-AF-20D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "HY-I20-DF-20D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 900, match: 99 },
          { partNo: "HY-I20-OL-20D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1100, match: 99 },
          { partNo: "HY-I20-BP-20D", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1500, match: 95 },
          { partNo: "HY-I20-IC-20D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3200, match: 92 },
          { partNo: "HY-I20-BA-20D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4000, match: 94 }
        ]
      },
      "2021": {
        "1.2L Petrol": [
          { partNo: "HY-I20-AF-21", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "HY-I20-BP-21", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "HY-I20-OL-21", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 900, match: 99 },
          { partNo: "HY-I20-SP-21", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 400, match: 96 },
          { partNo: "HY-I20-BA-21", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3800, match: 94 },
          { partNo: "HY-I20-SA-21", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2300, match: 93 },
          { partNo: "HY-I20-CP-21", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 700, match: 97 }
        ]
      },
      "2022": {
        "1.0L Turbo Petrol": [
          { partNo: "HY-I20-FP-22", name: "Fuel Pump", category: "engine", reason: "Maintains proper fuel flow", price: 2200, match: 96 },
          { partNo: "HY-I20-SA-22", name: "Shock Absorber", category: "suspension", reason: "Improves ride comfort", price: 2800, match: 94 },
          { partNo: "HY-I20-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "HY-I20-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1400, match: 95 },
          { partNo: "HY-I20-TUR-22", name: "Turbo Charger", category: "engine", reason: "Engine performance", price: 12000, match: 91 },
          { partNo: "HY-I20-OL-22", name: "Engine Oil (Turbo)", category: "engine", reason: "Lubrication", price: 950, match: 99 },
          { partNo: "HY-I20-IC-22", name: "Intercooler", category: "cooling", reason: "Turbo cooling", price: 5000, match: 88 }
        ]
      }
    },
    "Creta": {
      "2021": {
        "1.5L Petrol": [
          { partNo: "HY-CR-AF-21P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 550, match: 98 },
          { partNo: "HY-CR-BP-21P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1500, match: 95 },
          { partNo: "HY-CR-OL-21P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1000, match: 99 },
          { partNo: "HY-CR-BA-21P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4200, match: 94 },
          { partNo: "HY-CR-SA-21P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3200, match: 93 },
          { partNo: "HY-CR-SP-21P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 450, match: 96 }
        ],
        "1.5L Diesel": [
          { partNo: "HY-CR-AF-21D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "HY-CR-DF-21D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 1000, match: 99 },
          { partNo: "HY-CR-OL-21D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1200, match: 99 },
          { partNo: "HY-CR-IC-21D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3500, match: 92 },
          { partNo: "HY-CR-BA-21D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4400, match: 94 },
          { partNo: "HY-CR-SA-21D", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3300, match: 93 }
        ]
      },
      "2022": {
        "1.4L Turbo Petrol": [
          { partNo: "HY-CR-AF-22T", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 550, match: 98 },
          { partNo: "HY-CR-BP-22T", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1600, match: 95 },
          { partNo: "HY-CR-OL-22T", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1100, match: 99 },
          { partNo: "HY-CR-TUR-22", name: "Turbo Charger", category: "engine", reason: "Engine performance", price: 13000, match: 91 },
          { partNo: "HY-CR-BA-22T", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4300, match: 94 },
          { partNo: "HY-CR-IC-22T", name: "Intercooler", category: "cooling", reason: "Turbo cooling", price: 5500, match: 88 }
        ]
      }
    }
  },

  "Tata": {
    "Nexon": {
      "2020": {
        "1.2L Petrol": [
          { partNo: "TA-NX-AF-20P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "TA-NX-BP-20P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1400, match: 95 },
          { partNo: "TA-NX-OL-20P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 900, match: 99 },
          { partNo: "TA-NX-SA-20P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2500, match: 93 },
          { partNo: "TA-NX-BA-20P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3900, match: 94 },
          { partNo: "TA-NX-SP-20P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 400, match: 96 }
        ],
        "1.5L Diesel": [
          { partNo: "TA-NX-AF-20D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "TA-NX-DF-20D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 950, match: 99 },
          { partNo: "TA-NX-OL-20D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1150, match: 99 },
          { partNo: "TA-NX-BP-20D", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1500, match: 95 },
          { partNo: "TA-NX-IC-20D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3200, match: 92 },
          { partNo: "TA-NX-BA-20D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4100, match: 94 }
        ]
      },
      "2021": {
        "EV": [
          { partNo: "TA-NX-BA-21E", name: "EV Battery Module", category: "electrical", reason: "Power system", price: 45000, match: 97 },
          { partNo: "TA-NX-BK-21E", name: "Brake Fluid", category: "brakes", reason: "Braking system", price: 400, match: 96 },
          { partNo: "TA-NX-TM-21E", name: "Thermal Management Unit", category: "cooling", reason: "Battery cooling", price: 8000, match: 92 },
          { partNo: "TA-NX-MO-21E", name: "Electric Motor", category: "engine", reason: "Drive motor", price: 35000, match: 95 },
          { partNo: "TA-NX-INV-21E", name: "Inverter Module", category: "electrical", reason: "Power conversion", price: 18000, match: 93 }
        ],
        "1.2L Petrol": [
          { partNo: "TA-NX-AF-21P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "TA-NX-BP-21P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1400, match: 95 },
          { partNo: "TA-NX-OL-21P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 900, match: 99 },
          { partNo: "TA-NX-SA-21P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2600, match: 93 },
          { partNo: "TA-NX-BA-21P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3900, match: 94 }
        ]
      },
      "2022": {
        "EV Max": [
          { partNo: "TA-NX-BA-22E", name: "EV Battery Module", category: "electrical", reason: "Power system", price: 50000, match: 98 },
          { partNo: "TA-NX-CM-22E", name: "Charging Module", category: "electrical", reason: "Fast charging", price: 12000, match: 94 },
          { partNo: "TA-NX-MO-22E", name: "Electric Motor", category: "engine", reason: "Drive motor", price: 38000, match: 96 },
          { partNo: "TA-NX-TM-22E", name: "Thermal Management Unit", category: "cooling", reason: "Battery cooling", price: 8500, match: 93 },
          { partNo: "TA-NX-BMS-22E", name: "Battery Management System", category: "electrical", reason: "Battery monitoring", price: 6000, match: 94 }
        ]
      }
    },
    "Punch": {
      "2022": {
        "1.2L Petrol": [
          { partNo: "TA-PU-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 450, match: 98 },
          { partNo: "TA-PU-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1200, match: 95 },
          { partNo: "TA-PU-OL-22", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 800, match: 99 },
          { partNo: "TA-PU-SA-22", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2000, match: 93 },
          { partNo: "TA-PU-BA-22", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3600, match: 94 },
          { partNo: "TA-PU-SP-22", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 350, match: 96 },
          { partNo: "TA-PU-CP-22", name: "Cabin Air Filter", category: "filters", reason: "Interior air quality", price: 600, match: 97 }
        ]
      }
    }
  },

  "Mahindra": {
    "XUV700": {
      "2021": {
        "2.0L Petrol": [
          { partNo: "MH-XUV-AF-21P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "MH-XUV-BP-21P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1600, match: 95 },
          { partNo: "MH-XUV-OL-21P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1100, match: 99 },
          { partNo: "MH-XUV-SA-21P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3500, match: 93 },
          { partNo: "MH-XUV-BA-21P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4500, match: 94 },
          { partNo: "MH-XUV-SP-21P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 450, match: 96 }
        ],
        "2.2L Diesel": [
          { partNo: "MH-XUV-AF-21D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 700, match: 98 },
          { partNo: "MH-XUV-DF-21D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 1200, match: 99 },
          { partNo: "MH-XUV-OL-21D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1400, match: 99 },
          { partNo: "MH-XUV-IC-21D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 4000, match: 92 },
          { partNo: "MH-XUV-BA-21D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4700, match: 94 },
          { partNo: "MH-XUV-SA-21D", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3700, match: 93 }
        ]
      },
      "2022": {
        "2.2L AWD Diesel": [
          { partNo: "MH-XUV-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 700, match: 98 },
          { partNo: "MH-XUV-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1700, match: 95 },
          { partNo: "MH-XUV-OL-22", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1400, match: 99 },
          { partNo: "MH-XUV-AWD-22", name: "AWD Transfer Case Fluid", category: "engine", reason: "AWD system", price: 1500, match: 91 },
          { partNo: "MH-XUV-BA-22", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4800, match: 94 },
          { partNo: "MH-XUV-SA-22", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3800, match: 93 }
        ]
      }
    },
    "Thar": {
      "2020": {
        "2.0L Petrol": [
          { partNo: "MH-TH-AF-20P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "MH-TH-BP-20P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1600, match: 95 },
          { partNo: "MH-TH-OL-20P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1100, match: 99 },
          { partNo: "MH-TH-SA-20P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3800, match: 93 },
          { partNo: "MH-TH-BA-20P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4400, match: 94 },
          { partNo: "MH-TH-SP-20P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 450, match: 96 }
        ],
        "2.2L Diesel": [
          { partNo: "MH-TH-AF-20D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 700, match: 98 },
          { partNo: "MH-TH-DF-20D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 1200, match: 99 },
          { partNo: "MH-TH-OL-20D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1400, match: 99 },
          { partNo: "MH-TH-IC-20D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3800, match: 92 },
          { partNo: "MH-TH-BA-20D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4600, match: 94 },
          { partNo: "MH-TH-SA-20D", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3900, match: 93 }
        ]
      },
      "2022": {
        "4x4 Diesel": [
          { partNo: "MH-TH-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 700, match: 98 },
          { partNo: "MH-TH-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1700, match: 95 },
          { partNo: "MH-TH-OL-22", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1400, match: 99 },
          { partNo: "MH-TH-4WD-22", name: "4WD Transfer Case Oil", category: "engine", reason: "4WD system", price: 1800, match: 90 },
          { partNo: "MH-TH-BA-22", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4700, match: 94 },
          { partNo: "MH-TH-IC-22", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3900, match: 92 }
        ]
      }
    }
  },

  "Kia": {
    "Seltos": {
      "2020": {
        "1.5L Petrol": [
          { partNo: "KI-SE-AF-20P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 550, match: 98 },
          { partNo: "KI-SE-BP-20P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1500, match: 95 },
          { partNo: "KI-SE-OL-20P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1000, match: 99 },
          { partNo: "KI-SE-SA-20P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3000, match: 93 },
          { partNo: "KI-SE-BA-20P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4100, match: 94 },
          { partNo: "KI-SE-SP-20P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 450, match: 96 }
        ],
        "1.5L Diesel": [
          { partNo: "KI-SE-AF-20D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "KI-SE-DF-20D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 1000, match: 99 },
          { partNo: "KI-SE-OL-20D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1200, match: 99 },
          { partNo: "KI-SE-IC-20D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3500, match: 92 },
          { partNo: "KI-SE-BA-20D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4300, match: 94 },
          { partNo: "KI-SE-SA-20D", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 3200, match: 93 }
        ]
      },
      "2022": {
        "1.4L Turbo Petrol": [
          { partNo: "KI-SE-AF-22", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 550, match: 98 },
          { partNo: "KI-SE-BP-22", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1600, match: 95 },
          { partNo: "KI-SE-OL-22", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 1100, match: 99 },
          { partNo: "KI-SE-TUR-22", name: "Turbo Charger", category: "engine", reason: "Engine performance", price: 13000, match: 91 },
          { partNo: "KI-SE-BA-22", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4200, match: 94 },
          { partNo: "KI-SE-IC-22", name: "Intercooler", category: "cooling", reason: "Turbo cooling", price: 5200, match: 88 }
        ]
      }
    },
    "Sonet": {
      "2021": {
        "1.2L Petrol": [
          { partNo: "KI-SO-AF-21P", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 500, match: 98 },
          { partNo: "KI-SO-BP-21P", name: "Brake Pads", category: "brakes", reason: "Ensures safe braking", price: 1300, match: 95 },
          { partNo: "KI-SO-OL-21P", name: "Engine Oil", category: "engine", reason: "Lubrication", price: 900, match: 99 },
          { partNo: "KI-SO-SA-21P", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2400, match: 93 },
          { partNo: "KI-SO-BA-21P", name: "Car Battery", category: "electrical", reason: "Power supply", price: 3800, match: 94 },
          { partNo: "KI-SO-SP-21P", name: "Spark Plugs", category: "engine", reason: "Ignition system", price: 400, match: 96 }
        ],
        "1.5L Diesel": [
          { partNo: "KI-SO-AF-21D", name: "Air Filter", category: "filters", reason: "Improves engine air intake", price: 600, match: 98 },
          { partNo: "KI-SO-DF-21D", name: "Diesel Filter", category: "filters", reason: "Fuel filtration", price: 950, match: 99 },
          { partNo: "KI-SO-OL-21D", name: "Engine Oil (Diesel)", category: "engine", reason: "Lubrication", price: 1150, match: 99 },
          { partNo: "KI-SO-IC-21D", name: "Injection Nozzles", category: "engine", reason: "Fuel injection", price: 3300, match: 92 },
          { partNo: "KI-SO-BA-21D", name: "Car Battery", category: "electrical", reason: "Power supply", price: 4000, match: 94 },
          { partNo: "KI-SO-SA-21D", name: "Shock Absorber", category: "suspension", reason: "Ride comfort", price: 2500, match: 93 }
        ]
      }
    }
  }
};

function loadParts() {
  const brand = document.getElementById("brandSelect").value;
  const model = document.getElementById("modelSelect").value;
  const year = document.getElementById("yearSelect").value;
  const engine = document.getElementById("engineSelect").value;
  const category = document.getElementById("categorySelect").value;

  console.log('📦 Loading parts for:', { brand, model, year, engine, category });

  const tableBody = document.getElementById("partsTable");
  tableBody.innerHTML = "";

  // Get parts from database
  const parts = partsDatabase?.[brand]?.[model]?.[year]?.[engine] || [];
  
  console.log('📊 Parts found:', parts.length);

  // Filter by category (or show all if no category selected)
  const filteredParts = category
    ? parts.filter(p => p.category === category)
    : parts;

  console.log('🔍 Filtered parts:', filteredParts.length);

  if (filteredParts.length === 0) {
    if (parts.length === 0) {
      // No parts found for this vehicle configuration
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; padding:20px; color:#999;">
            ❌ No parts found for this vehicle configuration
          </td>
        </tr>
      `;
    } else {
      // Parts exist but no match for selected category
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; padding:20px; color:#999;">
            ❌ No parts found for selected category
          </td>
        </tr>
      `;
    }
    return;
  }

  // Populate table with parts
  filteredParts.forEach(part => {
    tableBody.innerHTML += `
      <tr>
        <td>${part.partNo}</td>
        <td><b>${part.name}</b></td>
        <td>${part.reason}</td>
        <td style="text-align:center;">₹${part.price}</td>
        <td style="text-align:center;">${part.match}%</td>
      </tr>
    `;
  });
}

// Display vehicles reference from the local database
function displayVehiclesReference() {
  const container = document.getElementById("vehiclesReference");
  if (!container) return;
  
  let html = "";
  const brands = Object.keys(vehicleDatabase);
  
  brands.forEach(brand => {
    const models = Object.keys(vehicleDatabase[brand]);
    const modelList = models.join(", ");
    
    html += `
      <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #667eea;">
        <h3 style="margin: 0 0 10px 0; color: #667eea;">🏭 ${brand}</h3>
        <p style="margin: 0; color: #666; font-size: 0.9em;">
          <b>Models:</b> ${modelList}
        </p>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

// Load garage data from localStorage
function displayGarage() {
  const garage = JSON.parse(localStorage.getItem("garage")) || [];
  // This function can be expanded to show saved vehicles
  console.log("📍 Garage loaded:", garage);
}

// Load metrics from API
async function loadMetrics() {
  try {
    const response = await fetch('/api/metrics');
    const metrics = await response.json();
    console.log("📊 Metrics loaded:", metrics);
  } catch (e) {
    console.warn("⚠️ Could not load metrics:", e);
  }
}

// Add vehicle to garage
function addToGarage() {
  const brand = document.getElementById("brandSelect").value;
  const model = document.getElementById("modelSelect").value;
  const year = document.getElementById("yearSelect").value;
  const engine = document.getElementById("engineSelect").value;
  
  if (!brand || !model || !year || !engine) {
    alert("⚠️ Please select a vehicle first");
    return;
  }
  
  const vehicle = { brand, model, year, engine, addedAt: new Date().toISOString() };
  const garage = JSON.parse(localStorage.getItem("garage")) || [];
  garage.push(vehicle);
  localStorage.setItem("garage", JSON.stringify(garage));
  
  alert("✅ Vehicle saved to your garage!");
}

// Retrain model (admin function)
async function retrainModel() {
  const token = document.getElementById("retrainToken").value;
  const trees = document.getElementById("treesInput").value;
  
  if (!token) {
    alert("⚠️ Please enter admin token");
    return;
  }
  
  const progressDiv = document.getElementById("retrainProgressBar");
  progressDiv.style.display = "block";
  
  try {
    const url = `/api/retrain-stream?token=${encodeURIComponent(token)}&trees=${encodeURIComponent(trees)}`;
    const response = await fetch(url);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const text = decoder.decode(value);
      const lines = text.split('\n').filter(l => l.trim());
      
      lines.forEach(line => {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.progress !== undefined) {
              const pct = Math.round(data.progress * 100);
              document.getElementById("progressFill").style.width = pct + "%";
              document.getElementById("progressText").innerText = `Progress: ${pct}%`;
            }
            if (data.metrics) {
              document.getElementById("retrainMetrics").style.display = "block";
              document.getElementById("retrainMetrics").innerHTML = JSON.stringify(data.metrics, null, 2);
            }
          } catch (e) { }
        }
      });
    }
  } catch (error) {
    console.error("Retrain error:", error);
    alert("❌ Error during retraining");
  }
}


