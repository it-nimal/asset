/**
 * Startup-Friendly IT Asset Specification & Category Configuration
 * Supports 10 core categories with dynamic device types and field definitions.
 */

export const INWARD_CATEGORIES = [
  'Computers & Laptops',
  'Enterprise Servers',
  'Network Infrastructure',
  'Printers & Imaging',
  'Monitors & Displays',
  'Mobile & Handhelds',
  'Power & Infrastructure',
  'CCTV & Surveillance',
  'Cables & Connectivity',
  'Other Hardware',
];

export const DEVICE_TYPES_BY_CATEGORY = {
  'Computers & Laptops': [
    'Laptop',
    'Desktop',
    'Workstation',
    'Mini PC',
    'Thin Client',
    'Other',
  ],
  'Enterprise Servers': [
    'Rack Server',
    'Tower Server',
    'Blade Server',
    'Storage Server',
    'Other',
  ],
  'Network Infrastructure': [
    'Network Switch',
    'Switch',
    'Router / Gateway',
    'Router',
    'Firewall',
    'Wireless Access Point',
    'Access Point',
    'PoE Injector / Power Adapter',
    'Wireless Controller',
    'Network Appliance',
    'Other',
  ],
  'Printers & Imaging': [
    'Laser Printer',
    'Inkjet Printer',
    'Multifunction Printer',
    'Multi-Function Copier',
    'Printer',
    'Scanner',
    'Barcode Printer',
    'Barcode / Label Printer',
    'Other',
  ],
  'Monitors & Displays': [
    'Monitor',
    'TV Display',
    'Projector',
    'Digital Display',
    'Other',
  ],
  'Mobile & Handhelds': [
    'Keypad Phone',
    'Smartphone',
    'Tablet',
    'Mobile Phone',
    'Handheld Scanner',
    'Other',
  ],
  'Power & Infrastructure': [
    'UPS / Inverter',
    'UPS / Inverter Battery',
    'Battery Bank / Rack',
    'PDU / Power Distribution',
    'Voltage Stabilizer / Servo',
    'Biometric Attendance Device',
    'Power Adapter / SMPS / Charger',
    'UPS',
    'Inverter',
    'Battery Bank',
    'PDU',
    'Power Backup',
    'Other',
  ],
  'CCTV & Surveillance': [
    'IP Camera',
    'CCTV Camera',
    'NVR',
    'DVR',
    'PoE Switch',
    'Surveillance HDD',
    'CCTV Power Supply / SMPS',
    'CCTV Monitor',
    'CCTV Storage',
    'Video Doorbell',
    'Other',
  ],
  'Cables & Connectivity': [
    'LAN Cable',
    'Fiber Cable',
    'HDMI Cable',
    'VGA Cable',
    'DisplayPort Cable',
    'USB Cable',
    'Power Cable',
    'Patch Cable',
    'Other',
  ],
  'Other Hardware': [
    'Mouse',
    'Keyboard',
    'Headphone',
    'Power Adapter / Charger',
    'Display / Video Adapter',
    'USB-C Hub / Multiport Adapter',
    'External Storage / Backup Drive',
    'Webcam / Conference System',
    'Projector',
    'Other',
  ],
};

/**
 * Field specifications for each device type / category.
 * Each field definition contains: key, label, type, placeholder, options (optional).
 */
const PRINTER_COMMON_PARTS = [
  { key: 'printHead', label: 'Print Head / Imaging Unit', type: 'text', placeholder: 'e.g. PrecisionCore Print Head / Thermal Head 203 dpi / Laser Drum' },
  { key: 'tonerCartridgeModel', label: 'Toner / Ink / Ribbon', type: 'text', placeholder: 'e.g. HP 88A / Canon 326 / Pantum TL-412HK / TSC Ribbon' },
  { key: 'drumFuserUnit', label: 'Drum / Fuser / Rollers', type: 'text', placeholder: 'e.g. Imaging Drum, Fuser Unit, Pickup Roller, Cutter' },
  { key: 'printerAccessories', label: 'Included Parts & Accessories', type: 'text', placeholder: 'e.g. Power Cord, USB/LAN Cable, Paper Tray, Ribbon Spindle' },
];

const BARCODE_PRINTER_SPECS = [
  { key: 'printTechnology', label: 'Printing Method', type: 'select', options: ['Direct Thermal', 'Thermal Transfer'], placeholder: 'Select Method' },
  { key: 'maxLabelWidth', label: 'Max Print Width', type: 'text', placeholder: 'e.g. 4 inch (104 mm)' },
  { key: 'resolution', label: 'Print Resolution', type: 'select', options: ['203 dpi', '300 dpi', '600 dpi'], placeholder: 'Resolution' },
  { key: 'printHead', label: 'Thermal Print Head', type: 'text', placeholder: 'e.g. 203 dpi / 300 dpi Thermal Print Head' },
  { key: 'tonerCartridgeModel', label: 'Thermal Ribbon / Label Roll', type: 'text', placeholder: 'e.g. 110mm x 300m Wax/Resin Ribbon' },
  { key: 'drumFuserUnit', label: 'Platen Roller / Cutter / Peeler', type: 'text', placeholder: 'e.g. Platen Roller, Auto Cutter, Label Peeler' },
  { key: 'printerAccessories', label: 'Included Parts & Accessories', type: 'text', placeholder: 'e.g. 24V Power Adapter, USB Cable, Ribbon Spindles, Core Holders' },
];

const MULTIFUNCTION_PRINTER_SPECS = [
  { key: 'functions', label: 'Functions Supported', type: 'text', placeholder: 'e.g. Print, Scan, Copy, Fax' },
  { key: 'printType', label: 'Print Technology', type: 'select', options: ['Monochrome Laser', 'Color Laser', 'Ink Tank'], placeholder: 'Select Type' },
  { key: 'adf', label: 'Automatic Document Feeder', type: 'select', options: ['Yes (50-Sheet ADF)', 'No'], placeholder: 'ADF' },
  { key: 'connectivity', label: 'Network Connectivity', type: 'text', placeholder: 'e.g. Gigabit Ethernet, Wi-Fi Direct, USB' },
  ...PRINTER_COMMON_PARTS,
];

export const SPECIFICATION_CONFIG = {
  // Computers & Laptops
  Laptop: [
    { key: 'processor', label: 'Processor / CPU', type: 'text', placeholder: 'e.g. Intel Core i5-1135G7 / AMD Ryzen 5' },
    { key: 'ram', label: 'RAM / Memory', type: 'select', options: ['4 GB', '8 GB', '16 GB', '32 GB', '64 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Primary Storage', type: 'text', placeholder: 'e.g. 512 GB NVMe SSD / 1 TB HDD' },
    { key: 'display', label: 'Display Size / Resolution', type: 'text', placeholder: 'e.g. 14" FHD IPS / 15.6" 1080p' },
    { key: 'operatingSystem', label: 'Operating System', type: 'select', options: ['Windows 11 Pro', 'Windows 10 Pro', 'Ubuntu Linux', 'macOS', 'None / DOS'], placeholder: 'Select OS' },
    { key: 'graphics', label: 'Graphics Card (GPU)', type: 'text', placeholder: 'e.g. Intel Iris Xe / NVIDIA RTX 3050' },
  ],
  Desktop: [
    { key: 'processor', label: 'Processor / CPU', type: 'text', placeholder: 'e.g. Intel Core i7-12700 / AMD Ryzen 7' },
    { key: 'ram', label: 'RAM / Memory', type: 'select', options: ['4 GB', '8 GB', '16 GB', '32 GB', '64 GB', '128 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Primary Storage', type: 'text', placeholder: 'e.g. 512 GB SSD + 1 TB HDD' },
    { key: 'formFactor', label: 'Cabinet Form Factor', type: 'select', options: ['Tower', 'Small Form Factor (SFF)', 'Micro / Tiny', 'All-in-One'], placeholder: 'Select Form Factor' },
    { key: 'operatingSystem', label: 'Operating System', type: 'select', options: ['Windows 11 Pro', 'Windows 10 Pro', 'Ubuntu Linux', 'DOS / No OS'], placeholder: 'Select OS' },
    { key: 'powerSupply', label: 'Power Supply (PSU)', type: 'text', placeholder: 'e.g. 260W 80 Plus Bronze' },
  ],
  Workstation: [
    { key: 'processor', label: 'Workstation Processor', type: 'text', placeholder: 'e.g. Intel Xeon W-2223 / AMD Threadripper' },
    { key: 'ram', label: 'ECC RAM', type: 'select', options: ['16 GB', '32 GB', '64 GB', '128 GB', '256 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Storage Config', type: 'text', placeholder: 'e.g. 1 TB NVMe SSD + 2 TB Enterprise HDD' },
    { key: 'graphics', label: 'Dedicated GPU', type: 'text', placeholder: 'e.g. NVIDIA Quadro RTX A4000 16GB' },
    { key: 'operatingSystem', label: 'Operating System', type: 'select', options: ['Windows 11 Pro for Workstations', 'Red Hat Enterprise Linux', 'Ubuntu Desktop'], placeholder: 'Select OS' },
  ],
  'Mini PC': [
    { key: 'processor', label: 'Processor', type: 'text', placeholder: 'e.g. Intel Core i3 / Celeron' },
    { key: 'ram', label: 'RAM', type: 'select', options: ['4 GB', '8 GB', '16 GB', '32 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Storage', type: 'text', placeholder: 'e.g. 256 GB SSD' },
    { key: 'operatingSystem', label: 'OS', type: 'select', options: ['Windows 11 Pro', 'Windows 10 IoT', 'Linux'], placeholder: 'Select OS' },
  ],
  'Thin Client': [
    { key: 'processor', label: 'Embedded Processor', type: 'text', placeholder: 'e.g. AMD GX-215JJ' },
    { key: 'ram', label: 'Flash RAM', type: 'select', options: ['2 GB', '4 GB', '8 GB', '16 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Flash Storage', type: 'text', placeholder: 'e.g. 16 GB / 32 GB eMMC' },
    { key: 'thinClientOS', label: 'ThinOS / Firmware', type: 'text', placeholder: 'e.g. Dell ThinOS / HP ThinPro / Windows 10 IoT' },
  ],

  // Enterprise Servers
  'Rack Server': [
    { key: 'processor', label: 'Processor(s)', type: 'text', placeholder: 'e.g. 2x Intel Xeon Silver 4314' },
    { key: 'ram', label: 'Server Memory', type: 'select', options: ['32 GB', '64 GB', '128 GB', '256 GB', '512 GB', '1 TB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Drive Bays & Disks', type: 'text', placeholder: 'e.g. 8x 1.2TB 10K SAS Hot-Plug' },
    { key: 'raid', label: 'RAID Controller', type: 'text', placeholder: 'e.g. PERC H750 8GB Cache' },
    { key: 'powerSupply', label: 'Redundant PSU', type: 'text', placeholder: 'e.g. Dual 800W Hot-Plug Platinum' },
    { key: 'rackUnits', label: 'Chassis Height', type: 'select', options: ['1U', '2U', '4U'], placeholder: 'Select Rack Units' },
  ],
  'Tower Server': [
    { key: 'processor', label: 'Processor', type: 'text', placeholder: 'e.g. Intel Xeon E-2324' },
    { key: 'ram', label: 'RAM', type: 'select', options: ['16 GB', '32 GB', '64 GB', '128 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Storage', type: 'text', placeholder: 'e.g. 2x 2TB SATA 7.2K' },
    { key: 'raid', label: 'RAID Level', type: 'text', placeholder: 'e.g. RAID 1 / RAID 5' },
  ],
  'Storage Server': [
    { key: 'rawCapacity', label: 'Raw Storage Capacity', type: 'text', placeholder: 'e.g. 24 TB / 48 TB' },
    { key: 'driveType', label: 'Drive Interface', type: 'select', options: ['SAS', 'SATA', 'NVMe', 'Hybrid'], placeholder: 'Select Drive Type' },
    { key: 'networkPorts', label: 'Storage Network Ports', type: 'text', placeholder: 'e.g. 2x 10GbE SFP+ / 4x 1GbE RJ45' },
  ],

  // Network Infrastructure
  Switch: [
    { key: 'ports', label: 'Total Ports', type: 'select', options: ['8-Port', '16-Port', '24-Port', '48-Port'], placeholder: 'Select Port Count' },
    { key: 'speed', label: 'Port Speed', type: 'select', options: ['10/100/1000 Mbps Gigabit', '10G Multi-Gigabit', '100 Mbps Fast Ethernet'], placeholder: 'Select Speed' },
    { key: 'poe', label: 'PoE Capability', type: 'select', options: ['Non-PoE', 'PoE (802.3af)', 'PoE+ (802.3at)', 'PoE++ (802.3bt)'], placeholder: 'Select PoE' },
    { key: 'management', label: 'Management Type', type: 'select', options: ['Managed (L2/L3)', 'Smart Managed', 'Unmanaged'], placeholder: 'Select Management' },
    { key: 'uplink', label: 'Uplink Ports', type: 'text', placeholder: 'e.g. 4x 10G SFP+' },
  ],
  Router: [
    { key: 'interfaces', label: 'WAN/LAN Interfaces', type: 'text', placeholder: 'e.g. 2x Gigabit WAN + 4x Gigabit LAN' },
    { key: 'throughput', label: 'NAT Throughput', type: 'text', placeholder: 'e.g. 1 Gbps / 2.5 Gbps' },
    { key: 'vpnSupport', label: 'VPN Capability', type: 'text', placeholder: 'e.g. IPsec, OpenVPN, WireGuard' },
  ],
  Firewall: [
    { key: 'throughput', label: 'Threat Protection Throughput', type: 'text', placeholder: 'e.g. 1.5 Gbps' },
    { key: 'licenseTier', label: 'License Bundle', type: 'text', placeholder: 'e.g. UTM / Enterprise Protection 1-Year' },
    { key: 'interfaces', label: 'Physical Interfaces', type: 'text', placeholder: 'e.g. 8x GE RJ45 + 2x SFP' },
  ],
  'Access Point': [
    { key: 'wifiStandard', label: 'Wi-Fi Generation', type: 'select', options: ['Wi-Fi 6 (802.11ax)', 'Wi-Fi 6E', 'Wi-Fi 5 (802.11ac)', 'Wi-Fi 7'], placeholder: 'Select Wi-Fi Standard' },
    { key: 'speedRating', label: 'Speed Rating', type: 'text', placeholder: 'e.g. AX3000 / AX1800 Dual Band' },
    { key: 'deployment', label: 'Deployment Mode', type: 'select', options: ['Ceiling Mount Indoor', 'Wall Mount', 'Outdoor Weatherproof'], placeholder: 'Select Deployment' },
  ],

  // Printers & Imaging
  Printer: [
    { key: 'printTechnology', label: 'Print Technology', type: 'select', options: ['Monochrome Laser', 'Color Laser', 'Inkjet / Ink Tank', 'Dot Matrix (Ribbon)', 'Thermal'], placeholder: 'Select Technology' },
    { key: 'connectivity', label: 'Connectivity', type: 'text', placeholder: 'e.g. USB 2.0, Ethernet LAN, Wi-Fi' },
    ...PRINTER_COMMON_PARTS,
  ],
  'Laser Printer': [
    { key: 'printType', label: 'Color / Monochrome', type: 'select', options: ['Monochrome (Black & White)', 'Color Laser'], placeholder: 'Select Color Mode' },
    { key: 'printSpeed', label: 'Print Speed', type: 'text', placeholder: 'e.g. 30 ppm / 40 ppm' },
    { key: 'duplex', label: 'Auto Duplex', type: 'select', options: ['Yes (Automatic Double-sided)', 'No (Manual)'], placeholder: 'Duplex' },
    { key: 'connectivity', label: 'Connectivity', type: 'text', placeholder: 'e.g. USB 2.0, Ethernet LAN, Wi-Fi' },
    ...PRINTER_COMMON_PARTS,
  ],
  'Inkjet Printer': [
    { key: 'printType', label: 'Ink System', type: 'select', options: ['Ink Tank (EcoTank / MegaTank)', 'Color Inkjet Cartridge', 'Photo Inkjet'], placeholder: 'Select Ink System' },
    { key: 'printSpeed', label: 'Print Speed', type: 'text', placeholder: 'e.g. 15 ppm Black / 8 ppm Color' },
    { key: 'connectivity', label: 'Connectivity', type: 'text', placeholder: 'e.g. USB 2.0, Wi-Fi, Ethernet' },
    ...PRINTER_COMMON_PARTS,
  ],
  'Multifunction Printer': MULTIFUNCTION_PRINTER_SPECS,
  'Multi-Function Copier': MULTIFUNCTION_PRINTER_SPECS,
  Scanner: [
    { key: 'scanType', label: 'Scanner Type', type: 'select', options: ['Flatbed + ADF', 'Sheet-fed Document Scanner', 'Handheld / Portable'], placeholder: 'Select Scanner Type' },
    { key: 'scanResolution', label: 'Optical Resolution', type: 'text', placeholder: 'e.g. 600 x 600 dpi / 1200 dpi' },
    { key: 'scanSpeed', label: 'Scan Speed', type: 'text', placeholder: 'e.g. 40 ppm / 80 ipm Duplex' },
    { key: 'printHead', label: 'CIS / CCD Scan Head & Lamp', type: 'text', placeholder: 'e.g. Dual CIS Sensor / LED Lamp Assembly' },
    { key: 'drumFuserUnit', label: 'ADF Pickup Roller / Pad', type: 'text', placeholder: 'e.g. Pickup Roller Kit, Separation Pad' },
    { key: 'printerAccessories', label: 'Included Parts & Accessories', type: 'text', placeholder: 'e.g. USB Cable, Power Adapter, Input/Output Tray' },
  ],
  'Barcode Printer': BARCODE_PRINTER_SPECS,
  'Barcode / Label Printer': BARCODE_PRINTER_SPECS,

  // Monitors & Displays
  Monitor: [
    { key: 'screenSize', label: 'Screen Size', type: 'select', options: ['18.5 inch', '21.5 inch', '23.8 inch', '27 inch', '32 inch', '34 inch Curved'], placeholder: 'Select Size' },
    { key: 'panelType', label: 'Panel Type', type: 'select', options: ['IPS', 'VA', 'TN', 'OLED'], placeholder: 'Select Panel' },
    { key: 'resolution', label: 'Native Resolution', type: 'select', options: ['1920x1080 Full HD', '2560x1440 2K QHD', '3840x2160 4K UHD'], placeholder: 'Select Resolution' },
    { key: 'inputPorts', label: 'Input Ports', type: 'text', placeholder: 'e.g. HDMI, DisplayPort, VGA, USB-C' },
    { key: 'refreshRate', label: 'Refresh Rate', type: 'select', options: ['60 Hz', '75 Hz', '100 Hz', '144 Hz', '165 Hz'], placeholder: 'Refresh Rate' },
  ],
  'TV Display': [
    { key: 'screenSize', label: 'Display Size', type: 'select', options: ['43 inch', '50 inch', '55 inch', '65 inch', '75 inch', '85 inch'], placeholder: 'Select Size' },
    { key: 'resolution', label: 'Resolution', type: 'select', options: ['4K Ultra HD', 'Full HD'], placeholder: 'Select Resolution' },
    { key: 'smartPlatform', label: 'Smart OS', type: 'text', placeholder: 'e.g. Google TV / Android / webOS' },
  ],
  Projector: [
    { key: 'brightness', label: 'Brightness (Lumens)', type: 'text', placeholder: 'e.g. 3500 ANSI Lumens' },
    { key: 'nativeResolution', label: 'Native Resolution', type: 'select', options: ['1080p Full HD', 'WXGA (1280x800)', '4K UHD'], placeholder: 'Select Resolution' },
    { key: 'lightSource', label: 'Lamp / Light Source', type: 'select', options: ['Laser', 'LED', 'Lamp'], placeholder: 'Select Source' },
  ],

  // Mobile & Handhelds
  'Keypad Phone': [
    { key: 'networkType', label: 'Cellular Band', type: 'select', options: ['4G VoLTE (Jio/Airtel/Vi)', '2G GSM Dual SIM', '4G Single SIM'], placeholder: 'Select Network' },
    { key: 'screenSize', label: 'Display Size', type: 'select', options: ['1.8 inch', '2.0 inch', '2.4 inch QVGA', '2.8 inch'], placeholder: 'Select Screen' },
    { key: 'battery', label: 'Battery Capacity', type: 'text', placeholder: 'e.g. 1000 mAh / 1200 mAh / 1500 mAh Removable' },
    { key: 'simType', label: 'SIM Configuration', type: 'select', options: ['Dual SIM', 'Single SIM'], placeholder: 'Select SIM' },
    { key: 'operatingSystem', label: 'Feature OS', type: 'text', placeholder: 'e.g. Series 30+ / KaiOS / Proprietary Feature OS' },
  ],
  Smartphone: [
    { key: 'ram', label: 'RAM', type: 'select', options: ['4 GB', '6 GB', '8 GB', '12 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Internal Storage', type: 'select', options: ['64 GB', '128 GB', '256 GB', '512 GB'], placeholder: 'Select Storage' },
    { key: 'networkType', label: 'Cellular Connectivity', type: 'select', options: ['5G Dual SIM', '4G LTE Dual SIM', '4G VoLTE'], placeholder: 'Select Network' },
    { key: 'operatingSystem', label: 'Mobile OS', type: 'select', options: ['Android 14', 'Android 13', 'iOS 17', 'iOS 16'], placeholder: 'Select OS' },
  ],
  'Mobile Phone': [
    { key: 'ram', label: 'RAM', type: 'select', options: ['4 GB', '6 GB', '8 GB', '12 GB'], placeholder: 'Select RAM' },
    { key: 'storage', label: 'Internal Storage', type: 'select', options: ['64 GB', '128 GB', '256 GB', '512 GB'], placeholder: 'Select Storage' },
    { key: 'networkType', label: 'Cellular Connectivity', type: 'select', options: ['5G Dual SIM', '4G LTE Dual SIM', '4G VoLTE'], placeholder: 'Select Network' },
    { key: 'operatingSystem', label: 'Mobile OS', type: 'select', options: ['Android 14', 'Android 13', 'iOS 17', 'iOS 16'], placeholder: 'Select OS' },
  ],
  Tablet: [
    { key: 'screenSize', label: 'Screen Size', type: 'select', options: ['8.7 inch', '10.1 inch', '10.9 inch', '11 inch', '12.9 inch'], placeholder: 'Select Size' },
    { key: 'connectivity', label: 'Network', type: 'select', options: ['Wi-Fi + Cellular (LTE/5G)', 'Wi-Fi Only'], placeholder: 'Select Network' },
    { key: 'storage', label: 'Storage', type: 'select', options: ['64 GB', '128 GB', '256 GB'], placeholder: 'Select Storage' },
    { key: 'operatingSystem', label: 'OS', type: 'text', placeholder: 'e.g. iPadOS / Android' },
  ],
  'Handheld Scanner': [
    { key: 'barcodeType', label: 'Scanning Capability', type: 'select', options: ['1D Barcode & 2D QR Code', '1D Laser Barcode Only'], placeholder: 'Select Capability' },
    { key: 'connectivity', label: 'Interface', type: 'select', options: ['Wireless (2.4GHz + Bluetooth)', 'USB Wired Cable'], placeholder: 'Select Interface' },
  ],

  // Power & Infrastructure
  'UPS / Inverter Battery': [
    { key: 'batteryCapacity', label: 'Battery Capacity (Ah)', type: 'select', options: ['150 Ah Tall Tubular', '200 Ah Tall Tubular', '220 Ah Tall Tubular', '100 Ah Tubular', '65 Ah SMF', '42 Ah SMF', '26 Ah SMF', '12 Ah SMF', '7.2 Ah SMF'], placeholder: 'Select Ah Rating' },
    { key: 'voltage', label: 'Nominal DC Voltage', type: 'select', options: ['12V DC', '24V DC', '48V DC', '6V DC', '2V DC'], placeholder: 'Select Voltage' },
    { key: 'batteryTechnology', label: 'Battery Chemistry', type: 'select', options: ['Tall Tubular Lead-Acid', 'SMF / VRLA (Sealed Maintenance Free)', 'Short Tubular', 'Gel Battery', 'Lithium (LiFePO4)'], placeholder: 'Select Chemistry' },
    { key: 'packConfiguration', label: 'Battery Pack Setup', type: 'select', options: ['Single Unit (1 Battery)', 'Set of 2 (24V)', 'Set of 4 (48V)', 'Bank of 8 (96V)', 'Bank of 16 (192V)'], placeholder: 'Select Pack Setup' },
  ],
  'UPS / Inverter': [
    { key: 'capacity', label: 'Power Rating (VA / Watts)', type: 'select', options: ['600 VA / 360W', '1000 VA / 600W', '2 kVA', '3 kVA Online', '5 kVA Online', '6 kVA Online', '10 kVA Online', '20 kVA Online'], placeholder: 'Select Capacity' },
    { key: 'topology', label: 'UPS Topology', type: 'select', options: ['Line-Interactive', 'Online Double-Conversion', 'Offline / Standby', 'Pure Sine Wave Inverter'], placeholder: 'Select Topology' },
    { key: 'phase', label: 'Phase Configuration', type: 'select', options: ['1-Phase In / 1-Phase Out (1:1)', '3-Phase In / 1-Phase Out (3:1)', '3-Phase In / 3-Phase Out (3:3)'], placeholder: 'Select Phase' },
    { key: 'batteryConfig', label: 'Battery Configuration', type: 'text', placeholder: 'e.g. Internal Sealed SMF / External Battery Bank' },
    { key: 'backupTime', label: 'Approx Backup Time', type: 'text', placeholder: 'e.g. 15-20 mins on full load' },
  ],
  UPS: [
    { key: 'capacity', label: 'Power Rating (VA / Watts)', type: 'select', options: ['600 VA / 360W', '1000 VA / 600W', '2 kVA', '3 kVA Online', '5 kVA Online', '10 kVA Online'], placeholder: 'Select Capacity' },
    { key: 'topology', label: 'UPS Topology', type: 'select', options: ['Line-Interactive', 'Online Double-Conversion', 'Offline / Standby'], placeholder: 'Select Topology' },
    { key: 'batteryConfig', label: 'Battery Configuration', type: 'text', placeholder: 'e.g. Internal 12V 7Ah x2 / External SMF Bank' },
    { key: 'backupTime', label: 'Approx Backup Time', type: 'text', placeholder: 'e.g. 15-20 mins on full load' },
  ],
  Inverter: [
    { key: 'capacity', label: 'Capacity Rating', type: 'text', placeholder: 'e.g. 1500 VA / 24V Pure Sine Wave' },
    { key: 'batterySupport', label: 'Battery Type Supported', type: 'text', placeholder: 'e.g. Tubular 150Ah x2' },
  ],
  'Battery Bank / Rack': [
    { key: 'rackType', label: 'Rack / Enclosure Type', type: 'select', options: ['Open Metal Rack (2-Tier)', 'Open Metal Rack (3/4-Tier)', 'Enclosed Steel Cabinet', 'Single Battery Trolley', 'Double Battery Trolley'], placeholder: 'Select Type' },
    { key: 'holdingCapacity', label: 'Holding Capacity', type: 'select', options: ['Holds 1-2 Batteries', 'Holds 4 Batteries (48V)', 'Holds 8 Batteries (96V)', 'Holds 16 Batteries (192V Bank)', 'Holds 30-32 Batteries (384V Bank)'], placeholder: 'Select Capacity' },
    { key: 'dcVoltage', label: 'Bus DC Voltage', type: 'select', options: ['12V / 24V DC', '48V DC', '96V DC', '192V DC', '240V DC', '384V DC'], placeholder: 'Select Voltage' },
    { key: 'dcBreaker', label: 'DC Isolator / Breaker', type: 'select', options: ['32A DC MCB', '63A DC MCB', '100A DC MCCB', '125A DC MCCB', '160A DC Isolator', 'None / Busbars'], placeholder: 'Select Breaker' },
  ],
  'Battery Bank': [
    { key: 'rackType', label: 'Rack / Enclosure Type', type: 'select', options: ['Open Metal Rack (2-Tier)', 'Open Metal Rack (3/4-Tier)', 'Enclosed Steel Cabinet', 'Trolley'], placeholder: 'Select Type' },
    { key: 'holdingCapacity', label: 'Holding Capacity', type: 'select', options: ['Holds 4 Batteries', 'Holds 8 Batteries', 'Holds 16 Batteries', 'Holds 30-32 Batteries'], placeholder: 'Select Capacity' },
    { key: 'dcVoltage', label: 'Bus DC Voltage', type: 'select', options: ['24V DC', '48V DC', '96V DC', '192V DC', '384V DC'], placeholder: 'Select Voltage' },
  ],
  'PDU / Power Distribution': [
    { key: 'pduType', label: 'PDU Technology', type: 'select', options: ['Basic PDU', 'Metered PDU (Digital Display)', 'Monitored PDU (IP Network)', 'Switched PDU (Remote Web Reboot)', 'ATS PDU (Dual Input)'], placeholder: 'Select Technology' },
    { key: 'inputRating', label: 'Input Current & Phase', type: 'select', options: ['16A Single Phase (230V)', '32A Single Phase (230V)', '10A Single Phase', '32A Three Phase (415V)'], placeholder: 'Select Input' },
    { key: 'sockets', label: 'Output Sockets', type: 'select', options: ['8x India 3-Pin (5A/15A)', '12x India 3-Pin', '8x IEC C13', '12x IEC C13 + 2x C19', '16x IEC C13 + 4x C19', '24x Sockets'], placeholder: 'Select Sockets' },
    { key: 'mounting', label: 'Mounting Form Factor', type: 'select', options: ['1U Horizontal Rackmount', '2U Horizontal Rackmount', '0U Vertical Rackmount', 'Surface Mount'], placeholder: 'Select Mounting' },
  ],
  PDU: [
    { key: 'pduType', label: 'PDU Technology', type: 'select', options: ['Basic PDU', 'Metered PDU', 'Monitored PDU', 'Switched PDU'], placeholder: 'Select Technology' },
    { key: 'inputRating', label: 'Input Current', type: 'select', options: ['16A Single Phase', '32A Single Phase', '10A Single Phase'], placeholder: 'Select Input' },
    { key: 'sockets', label: 'Output Sockets', type: 'text', placeholder: 'e.g. 8x IEC C13 + 2x C19 / 8x 3-Pin' },
    { key: 'mounting', label: 'Mounting Form Factor', type: 'select', options: ['1U Horizontal Rackmount', '0U Vertical Rackmount'], placeholder: 'Select Mounting' },
  ],
  'Voltage Stabilizer / Servo': [
    { key: 'rating', label: 'Rating / Capacity (kVA)', type: 'select', options: ['1 kVA / 2 kVA', '3 kVA / 5 kVA', '7.5 kVA / 10 kVA', '15 kVA / 20 kVA', '30 kVA / 50 kVA'], placeholder: 'Select Capacity' },
    { key: 'phase', label: 'Phase Configuration', type: 'select', options: ['Single Phase (1:1 - 230V)', 'Three Phase Balanced (3:3 - 415V)', 'Three Phase Unbalanced (3:3 - 415V)'], placeholder: 'Select Phase' },
    { key: 'inputRange', label: 'Input Voltage Range', type: 'select', options: ['160V - 260V AC (Standard)', '140V - 280V AC (Wide)', '90V - 280V AC (Ultra Wide)', '300V - 460V AC (3-Phase)'], placeholder: 'Select Range' },
    { key: 'cooling', label: 'Cooling / Construction', type: 'select', options: ['Air Cooled (Copper Wound)', 'Oil Cooled (Heavy Duty Servo)'], placeholder: 'Select Cooling' },
  ],
  'Biometric Attendance Device': [
    { key: 'authModes', label: 'Authentication Modes', type: 'select', options: ['Fingerprint + RFID Card + PIN', 'AI Face Recognition + Fingerprint + RFID', 'AI Face Recognition + RFID', 'Fingerprint Only', 'RFID Card Only'], placeholder: 'Select Auth Modes' },
    { key: 'userCapacity', label: 'User Record Capacity', type: 'select', options: ['1,000 Faces / 3,000 Fingerprints / 100,000 Logs', '3,000 Fingerprints / 50,000 Logs', '5,000 Faces / 10,000 Cards / 200,000 Logs', '500 Users (Basic)'], placeholder: 'Select Capacity' },
    { key: 'connectivity', label: 'Communication Interface', type: 'select', options: ['TCP/IP LAN (Ethernet) + USB Host', 'Wi-Fi + TCP/IP LAN + USB Host', '4G SIM Cellular + Wi-Fi + LAN', 'USB Flash Drive Offline Only'], placeholder: 'Select Interface' },
    { key: 'accessControl', label: 'Door Lock Relay', type: 'select', options: ['Door Access Relay (EM Lock Support)', 'Attendance Only (No Door Lock Relay)', 'Multi-Door Interface (Wiegand)'], placeholder: 'Select Access Relay' },
  ],

  // CCTV & Surveillance
  'IP Camera': [
    { key: 'resolution', label: 'Sensor Resolution', type: 'select', options: ['2 MP (1080p)', '4 MP (2K Quad HD)', '5 MP', '8 MP (4K UHD)'], placeholder: 'Select Resolution' },
    { key: 'formFactor', label: 'Camera Form Factor', type: 'select', options: ['Dome Camera (Indoor)', 'Bullet Camera (Outdoor IP67)', 'PTZ Speed Dome'], placeholder: 'Select Form Factor' },
    { key: 'lens', label: 'Focal Length / Lens', type: 'select', options: ['2.8mm Wide Angle', '3.6mm Standard', '4mm', '2.8-12mm Motorized Varifocal'], placeholder: 'Select Lens' },
    { key: 'nightVision', label: 'Night Vision IR Range', type: 'text', placeholder: 'e.g. 30 Meters IR / Color Night Vision' },
    { key: 'powerSupply', label: 'Power Source', type: 'select', options: ['PoE (802.3af)', '12V DC Adapter'], placeholder: 'Select Power' },
  ],
  NVR: [
    { key: 'channels', label: 'Video Channels', type: 'select', options: ['4 Channels', '8 Channels', '16 Channels', '32 Channels', '64 Channels'], placeholder: 'Select Channels' },
    { key: 'storageBays', label: 'SATA HDD Bays', type: 'select', options: ['1 SATA Bay (Up to 8TB)', '2 SATA Bays (Up to 16TB)', '4 SATA Bays', '8 SATA Bays'], placeholder: 'Select Bays' },
    { key: 'poePorts', label: 'Built-in PoE Ports', type: 'text', placeholder: 'e.g. 8x PoE Ports / Non-PoE' },
    { key: 'maxBandwidth', label: 'Incoming Bandwidth', type: 'text', placeholder: 'e.g. 80 Mbps / 160 Mbps' },
  ],

  // Cables & Connectivity
  'LAN Cable': [
    { key: 'categoryRating', label: 'Category Standard', type: 'select', options: ['Cat 6 UTP', 'Cat 6A STP/FTP', 'Cat 5e UTP', 'Cat 7 S/FTP'], placeholder: 'Select Standard' },
    { key: 'length', label: 'Length / Roll Size', type: 'text', placeholder: 'e.g. 305 Meter Box / 1 Meter Patch / 3 Meter' },
    { key: 'color', label: 'Color Code', type: 'text', placeholder: 'e.g. Blue / Grey / Yellow' },
  ],
  'Fiber Cable': [
    { key: 'fiberType', label: 'Fiber Mode', type: 'select', options: ['Single Mode (OS2)', 'Multi Mode (OM3)', 'Multi Mode (OM4)'], placeholder: 'Select Mode' },
    { key: 'coreCount', label: 'Cores Count', type: 'select', options: ['2-Core Simplex/Duplex', '6-Core', '12-Core', '24-Core'], placeholder: 'Select Cores' },
    { key: 'length', label: 'Cable Length', type: 'text', placeholder: 'e.g. 500 Meters / 1000 Meters Roll' },
  ],
  'HDMI Cable': [
    { key: 'version', label: 'HDMI Version', type: 'select', options: ['HDMI 2.0 (4K@60Hz)', 'HDMI 2.1 (8K@60Hz)', 'HDMI 1.4'], placeholder: 'Select Version' },
    { key: 'length', label: 'Length', type: 'text', placeholder: 'e.g. 1.5m / 3m / 5m / 10m / 15m' },
  ],
  'Power Cable': [
    { key: 'plugType', label: 'Plug / Connector Type', type: 'text', placeholder: 'e.g. Indian 3-Pin to IEC C13 / C19' },
    { key: 'gaugeRating', label: 'Gauge / Amperage', type: 'select', options: ['16A Heavy Duty', '10A Standard', '6A Desktop'], placeholder: 'Select Gauge' },
  ],
  'Power Adapter / Charger': [
    { key: 'wattageRating', label: 'Wattage & Output Voltage', type: 'select', options: ['65W USB-C (20V/3.25A)', '45W USB-C (20V/2.25A)', '90W (19.5V/4.62A)', '65W Barrel (19.5V/3.33A)', '100W USB-C PD', '130W Dell Type-C', '140W Apple MagSafe', '12V 2A DC', '12V 5A DC', '24V 1A DC'], placeholder: 'Select Rating' },
    { key: 'connectorType', label: 'Connector / Pin Type', type: 'select', options: ['USB Type-C', '4.5mm Blue Pin (HP/Dell)', '7.4mm Barrel Pin', 'Lenovo Slim Tip (Yellow Rectangular)', 'MagSafe 3', 'DC Jack 5.5x2.1mm', 'Micro USB'], placeholder: 'Select Connector' },
    { key: 'compatibleBrand', label: 'Compatible Brand / Model', type: 'text', placeholder: 'e.g. Dell Latitude / HP EliteBook / ThinkPad' },
    { key: 'powerCord', label: 'Included Power Cord', type: 'select', options: ['3-Pin India AC Cord Included', '2-Pin AC Cord Included', 'Wall Plug (Direct Insert)', 'Adapter Brick Only'], placeholder: 'Select AC Cord' },
  ],
  'Power Adapter / SMPS / Charger': [
    { key: 'wattageRating', label: 'Wattage & Output Rating', type: 'text', placeholder: 'e.g. 65W USB-C / 12V 5A DC SMPS / 12V 2A' },
    { key: 'connectorType', label: 'Connector / Terminal', type: 'text', placeholder: 'e.g. USB-C / DC 5.5x2.1mm / Screw Terminal' },
    { key: 'formFactor', label: 'Enclosure / Form', type: 'select', options: ['Desktop Brick Adapter', 'Wall Mount Plug', 'Metal Mesh SMPS Box', 'DIN Rail Mount'], placeholder: 'Select Form' },
  ],
  'Display / Video Adapter': [
    { key: 'adapterType', label: 'Adapter Function', type: 'select', options: ['HDMI to VGA Converter (Active)', 'USB-C to HDMI 4K', 'USB-C to VGA', 'DisplayPort to HDMI', 'Mini DisplayPort to HDMI/VGA', 'HDMI to DVI'], placeholder: 'Select Function' },
    { key: 'resolutionSupport', label: 'Max Resolution Support', type: 'select', options: ['Full HD 1080p @ 60Hz', '4K UHD @ 30Hz', '4K UHD @ 60Hz', '8K UHD'], placeholder: 'Select Resolution' },
    { key: 'audioSupport', label: 'Audio & Power Port', type: 'select', options: ['Audio 3.5mm Aux Out + Micro-USB Power', 'Digital Audio Passthrough', 'Video Only'], placeholder: 'Select Audio' },
  ],
  'USB-C Hub / Multiport Adapter': [
    { key: 'hubType', label: 'Hub Configuration', type: 'select', options: ['7-in-1 Dual HDMI + USB 3.0 + PD', '5-in-1 4K HDMI + USB 3.0', '8-in-1 with Gigabit Ethernet', 'Dual Display Docking Station'], placeholder: 'Select Configuration' },
    { key: 'pdPassThrough', label: 'USB-C Power Delivery (PD)', type: 'select', options: ['100W PD Pass-through', '85W PD Pass-through', '60W PD Pass-through', 'Data Only (No PD Charging)'], placeholder: 'Select PD' },
    { key: 'videoOutputs', label: 'Display Output Ports', type: 'text', placeholder: 'e.g. 1x HDMI 4K, 1x VGA, 1x DisplayPort' },
  ],
  'PoE Injector / Power Adapter': [
    { key: 'poeStandard', label: 'PoE Standard & Voltage', type: 'select', options: ['48V 802.3af/at Gigabit PoE (30W)', '24V Passive Gigabit PoE (12W/24W)', '48V Passive PoE', '802.3bt Ultra PoE (60W/90W)'], placeholder: 'Select PoE Standard' },
    { key: 'lanSpeed', label: 'Ethernet Data Speed', type: 'select', options: ['Gigabit 10/100/1000 Mbps', 'Fast Ethernet 10/100 Mbps', '2.5G Multi-Gigabit'], placeholder: 'Select Speed' },
  ],
  Mouse: [
    { key: 'connectivity', label: 'Connectivity', type: 'select', options: ['USB Wired', 'Wireless (2.4GHz Dongle)', 'Bluetooth', 'Dual Wireless + Bluetooth'], placeholder: 'Select Connectivity' },
    { key: 'sensorType', label: 'Sensor / DPI', type: 'text', placeholder: 'e.g. Optical 1000 DPI / 1600 DPI' },
  ],
  Keyboard: [
    { key: 'connectivity', label: 'Connectivity', type: 'select', options: ['USB Wired', 'Wireless (2.4GHz Dongle)', 'Bluetooth'], placeholder: 'Select Connectivity' },
    { key: 'layout', label: 'Keyboard Layout', type: 'select', options: ['Full-Size (with Numpad)', 'Tenkeyless (TKL)', 'Compact 75%'], placeholder: 'Select Layout' },
  ],
  Headphone: [
    { key: 'connectivity', label: 'Interface / Connectivity', type: 'select', options: ['USB Wired', '3.5mm Audio Jack', 'Bluetooth Wireless', 'USB-C'], placeholder: 'Select Interface' },
    { key: 'micType', label: 'Microphone', type: 'select', options: ['Built-in Boom Mic (Noise Cancelling)', 'Inline Mic', 'No Mic'], placeholder: 'Select Mic' },
  ],
};

/**
 * Returns list of relevant specification fields for a given category and device type.
 */
export function getSpecificationsForDevice(category, deviceType) {
  if (deviceType && SPECIFICATION_CONFIG[deviceType]) {
    return SPECIFICATION_CONFIG[deviceType];
  }

  // Fallback defaults for general categories
  if (category === 'Cables & Connectivity') {
    return [
      { key: 'cableType', label: 'Cable Specification', type: 'text', placeholder: 'e.g. Shielded Copper Wire / Standard Gauge' },
      { key: 'length', label: 'Length / Packaging', type: 'text', placeholder: 'e.g. 1.8 Meters / 100 Meter Drum' },
      { key: 'connectorType', label: 'End Connectors', type: 'text', placeholder: 'e.g. Male to Male / RJ45' },
    ];
  }

  if (category === 'Other Hardware') {
    return [
      { key: 'technicalSpecs', label: 'Technical Specifications', type: 'text', placeholder: 'e.g. Key technical parameters' },
      { key: 'powerRequirement', label: 'Power Rating', type: 'text', placeholder: 'e.g. 230V AC / 12V DC 2A' },
      { key: 'dimensions', label: 'Physical Dimensions / Weight', type: 'text', placeholder: 'e.g. 250 x 180 x 45 mm' },
    ];
  }

  // Default general specification fields
  return [
    { key: 'specificationDetails', label: 'Technical Specifications', type: 'text', placeholder: 'e.g. Core hardware parameters & ratings' },
    { key: 'interfacePorts', label: 'Connectivity / Ports', type: 'text', placeholder: 'e.g. USB, LAN, HDMI' },
  ];
}
