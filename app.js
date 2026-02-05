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

function identifyVehicle() {
  const brand = brandSelect.value;
  const model = modelSelect.value;
  const year = yearSelect.value;
  const engine = engineSelect.value;

  if (!brand || !model || !year || !engine) {
    alert("⚠️ Please select all vehicle details");
    return;
 document.getElementById("categorySelect").disabled = false;

  }

  document.getElementById("vehicleInfo").style.display = "block";
  document.getElementById("vehicleInfo").innerHTML = `
    <h3>🚗 Vehicle Identified</h3>
    <p><b>Brand:</b> ${brand}</p>
    <p><b>Model:</b> ${model}</p>
    <p><b>Year:</b> ${year}</p>
    <p><b>Engine:</b> ${engine}</p>
  `;

  document.getElementById("partsSection").style.display = "block";
}

const partsDatabase = {
  "Maruti Suzuki": {
    "Swift": {
      "2020": {
        "1.2L Petrol": [
          {
            partNo: "MS-SW-AF-01",
            name: "Air Filter",
            category: "filters",
            reason: "Improves engine air intake",
            price: 450,
            match: 98
          },
          {
            partNo: "MS-SW-BP-02",
            name: "Brake Pads",
            category: "brakes",
            reason: "Ensures safe braking",
            price: 1200,
            match: 95
          }
        ]
      }
    }
  },

  "Hyundai": {
    "i20": {
      "2022": {
        "1.0L Turbo Petrol": [
          {
            partNo: "HY-I20-FP-11",
            name: "Fuel Pump",
            category: "engine",
            reason: "Maintains proper fuel flow",
            price: 2200,
            match: 96
          },
          {
            partNo: "HY-I20-SA-22",
            name: "Shock Absorber",
            category: "suspension",
            reason: "Improves ride comfort",
            price: 2800,
            match: 94
          }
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

  const tableBody = document.getElementById("partsTable");
  tableBody.innerHTML = "";

  const parts =
    partsDatabase?.[brand]?.[model]?.[year]?.[engine] || [];

  // Filter by category (like Boodmo)
  const filteredParts = category
    ? parts.filter(p => p.category === category)
    : parts;

  if (filteredParts.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding:20px; color:#999;">
          ❌ No parts found for selected category
        </td>
      </tr>
    `;
    return;
  }

  // Populate table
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

