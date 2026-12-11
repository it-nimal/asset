import * as XLSX from 'xlsx';

export const MASTER_38_COLUMNS = [
  'S/N',
  'Plant',
  'Assest No.',
  'User Status',
  'User Name',
  'Emp. Code',
  "Mail Id's",
  'Department',
  'Official Number',
  'PC Group',
  'Host-Name',
  'IP Address',
  'eScan Policy',
  'System Type',
  'System Brand',
  'Model No.',
  'Serial Number',
  'Bill Copy & Date',
  'Warranty Details',
  'Windows',
  'Windows Type',
  'Windows License Keys',
  "Office Software's",
  'Office License Keys',
  'Mail Software',
  'SAP ID',
  'User Name (Login)',
  'New ID/Login Password',
  'Antivirus',
  'Other Software',
  "Processor Full Detail's",
  'RAM',
  'HDD',
  'LCD Screen',
  'LCD Sr. No',
  'Data Backup',
  'Mobiles, Accessories & Other',
  'Remark',
];

export const SAMPLE_MASTER_ROWS = [
  {
    'S/N': 1,
    'Plant': 'Vitromed',
    'Assest No.': 'AST-VIT-0130',
    'User Status': 'Active',
    'User Name': 'Rajnath Singh',
    'Emp. Code': 'VIT-1001',
    "Mail Id's": 'rajnath.s@vitromed.com',
    'Department': 'IT',
    'Official Number': '+91-9876543210',
    'PC Group': 'Workgroup',
    'Host-Name': 'IT-LAP-01',
    'IP Address': '192.168.8.75',
    'eScan Policy': 'Production-Secure',
    'System Type': 'Laptop',
    'System Brand': 'Dell',
    'Model No.': 'Latitude 5440',
    'Serial Number': 'DLL5440XYZ99',
    'Bill Copy & Date': 'INV-2024-8841 (15-01-2024)',
    'Warranty Details': '3 Years On-Site Comprehensive',
    'Windows': 'Windows 11 Pro 64-bit',
    'Windows Type': 'OEM Digital',
    'Windows License Keys': 'W11P-XXXXX-XXXXX-XXXXX-XXXXX',
    "Office Software's": 'Microsoft 365 Business Standard',
    'Office License Keys': 'O365-SUBSCRIPTION',
    'Mail Software': 'Outlook Web & Desktop',
    'SAP ID': 'SAP-IT-01',
    'User Name (Login)': 'rajnath',
    'New ID/Login Password': 'InitPassword@123',
    'Antivirus': 'eScan Endpoint Security',
    'Other Software': 'VS Code, PuTTY, FileZilla',
    "Processor Full Detail's": '13th Gen Intel Core i5-1345U @ 1.60GHz',
    'RAM': '16 GB DDR4',
    'HDD': '512 GB NVMe SSD',
    'LCD Screen': '14 inch FHD Anti-Glare',
    'LCD Sr. No': 'N/A',
    'Data Backup': 'Daily Cloud (OneDrive)',
    'Mobiles, Accessories & Other': 'Laptop Backpack, 65W Type-C Charger, Wireless Mouse',
    'Remark': 'Stationed at IT Operations desk',
  },
  {
    'S/N': 2,
    'Plant': 'Vitromed',
    'Assest No.': 'AST-VIT-0131',
    'User Status': 'Active',
    'User Name': 'Priya Sharma',
    'Emp. Code': 'VIT-1002',
    "Mail Id's": 'priya.s@vitromed.com',
    'Department': 'Accounts',
    'Official Number': '+91-9876543211',
    'PC Group': 'Workgroup',
    'Host-Name': 'ACC-DESK-02',
    'IP Address': '192.168.8.28',
    'eScan Policy': 'Standard',
    'System Type': 'Desktop',
    'System Brand': 'HP',
    'Model No.': 'ProDesk 400 G9',
    'Serial Number': 'HPD400G98172',
    'Bill Copy & Date': 'INV-2023-7412 (10-08-2023)',
    'Warranty Details': '3 Years Next Business Day',
    'Windows': 'Windows 10 Pro 64-bit',
    'Windows Type': 'OEM License',
    'Windows License Keys': 'W10P-XXXXX-XXXXX-XXXXX-XXXXX',
    "Office Software's": 'MS Office 2021 Home & Business',
    'Office License Keys': 'XWNTF-XXXXX-XXXXX-XXXXX-XXXXX',
    'Mail Software': 'Outlook Desktop',
    'SAP ID': 'SAP-ACC-04',
    'User Name (Login)': 'priya.acc',
    'New ID/Login Password': 'Account@2024',
    'Antivirus': 'eScan Endpoint Security',
    'Other Software': 'Tally Prime, Computax',
    "Processor Full Detail's": 'Intel Core i7-12700 @ 2.10GHz',
    'RAM': '16 GB DDR4',
    'HDD': '512 GB SSD + 1 TB HDD',
    'LCD Screen': '22 inch HP FHD Monitor',
    'LCD Sr. No': 'CN4810294J',
    'Data Backup': 'Daily Server Backup',
    'Mobiles, Accessories & Other': '600VA UPS, USB Keyboard & Optical Mouse',
    'Remark': 'Primary accounting terminal',
  },
  {
    'S/N': 3,
    'Plant': 'Biotech',
    'Assest No.': 'AST-BIO-0045',
    'User Status': 'Available',
    'User Name': 'Unassigned',
    'Emp. Code': 'N/A',
    "Mail Id's": 'N/A',
    'Department': 'Administration',
    'Official Number': 'Ext: 204',
    'PC Group': 'Voice-VLAN',
    'Host-Name': 'IP-PHONE-BIO-01',
    'IP Address': '192.168.10.45',
    'eScan Policy': 'N/A',
    'System Type': 'Matrix IP Phone',
    'System Brand': 'Matrix Telecom',
    'Model No.': 'SPARSH VP210',
    'Serial Number': 'MTX-VP210-9941',
    'Bill Copy & Date': 'INV-TEL-2024 (02-02-2024)',
    'Warranty Details': '1 Year Standard OEM',
    'Windows': 'Embedded Linux Firmware',
    'Windows Type': 'N/A',
    'Windows License Keys': 'N/A',
    "Office Software's": 'N/A',
    'Office License Keys': 'N/A',
    'Mail Software': 'N/A',
    'SAP ID': 'N/A',
    'User Name (Login)': 'admin',
    'New ID/Login Password': 'Matrix@123',
    'Antivirus': 'N/A',
    'Other Software': 'Matrix PBX SIP Firmware v3.2',
    "Processor Full Detail's": 'ARM Embedded VoIP DSP',
    'RAM': '256 MB',
    'HDD': '128 MB Flash',
    'LCD Screen': '128x64 Graphical LCD Display',
    'LCD Sr. No': 'N/A',
    'Data Backup': 'N/A',
    'Mobiles, Accessories & Other': 'Handset, Curly Cord, RJ45 LAN Cable, 5V PoE Adapter',
    'Remark': 'Stationed at Biotech Reception / Conference table',
  },
  {
    'S/N': 4,
    'Plant': 'Vitromed',
    'Assest No.': 'AST-VIT-0132',
    'User Status': 'Available',
    'User Name': 'Unassigned',
    'Emp. Code': 'N/A',
    "Mail Id's": 'N/A',
    'Department': 'IT',
    'Official Number': 'N/A',
    'PC Group': 'Network-Mgmt',
    'Host-Name': 'SW-CORE-VIT-01',
    'IP Address': '192.168.8.2',
    'eScan Policy': 'N/A',
    'System Type': 'Network Switch',
    'System Brand': 'Cisco',
    'Model No.': 'Catalyst 9200-24P',
    'Serial Number': 'FOC2419S8ZX',
    'Bill Copy & Date': 'INV-NET-2023-11 (18-11-2023)',
    'Warranty Details': 'Enhanced Limited Lifetime Warranty (E-LLW)',
    'Windows': 'Cisco IOS-XE 17.9',
    'Windows Type': 'N/A',
    'Windows License Keys': 'Network Essentials License',
    "Office Software's": 'N/A',
    'Office License Keys': 'N/A',
    'Mail Software': 'N/A',
    'SAP ID': 'N/A',
    'User Name (Login)': 'cisco_admin',
    'New ID/Login Password': 'V!tr0#Switch24',
    'Antivirus': 'N/A',
    'Other Software': 'SSHv2, SNMPv3, TACACS+',
    "Processor Full Detail's": 'Multicore x86 Network Processor',
    'RAM': '4 GB',
    'HDD': '4 GB eMMC Flash',
    'LCD Screen': 'N/A',
    'LCD Sr. No': 'N/A',
    'Data Backup': 'Weekly Config Trivial FTP Backup',
    'Mobiles, Accessories & Other': 'Rackmount Brackets, AC Power Cable, Console Cable',
    'Remark': 'Mounted in 2nd Floor Server Room Rack A3',
  },
  {
    'S/N': 5,
    'Plant': 'Biotech',
    'Assest No.': 'AST-BIO-0046',
    'User Status': 'Available',
    'User Name': 'Unassigned',
    'Emp. Code': 'N/A',
    "Mail Id's": 'N/A',
    'Department': 'IT Stock bay',
    'Official Number': 'N/A',
    'PC Group': 'N/A',
    'Host-Name': 'N/A',
    'IP Address': 'N/A',
    'eScan Policy': 'N/A',
    'System Type': 'Peripherals / Accessories',
    'System Brand': 'Logitech',
    'Model No.': 'MK270 Wireless Combo',
    'Serial Number': 'N/A',
    'Bill Copy & Date': 'INV-ACC-8812 (05-04-2024)',
    'Warranty Details': '1 Year Replacement Warranty',
    'Windows': 'Plug & Play (USB Dongle)',
    'Windows Type': 'N/A',
    'Windows License Keys': 'N/A',
    "Office Software's": 'N/A',
    'Office License Keys': 'N/A',
    'Mail Software': 'N/A',
    'SAP ID': 'N/A',
    'User Name (Login)': 'N/A',
    'New ID/Login Password': 'N/A',
    'Antivirus': 'N/A',
    'Other Software': 'N/A',
    "Processor Full Detail's": '2.4GHz Wireless USB Nano Receiver',
    'RAM': 'N/A',
    'HDD': 'N/A',
    'LCD Screen': 'N/A',
    'LCD Sr. No': 'N/A',
    'Data Backup': 'N/A',
    'Mobiles, Accessories & Other': '1x Wireless Keyboard, 1x Optical Mouse, 1x USB Nano Dongle, 2x AAA + 1x AA Alkaline Batteries',
    'Remark': 'Spare workstation combo in Biotech IT depot. S/N is N/A (safe auto-tagging without duplicate warnings).',
  },
];

export const INWARD_INSTRUCTIONS = [
  { 'Column / Field': 'Plant', 'Description': 'Facility / Location name (e.g. "Vitromed", "Biotech").', 'Required?': 'Recommended' },
  { 'Column / Field': 'Assest No.', 'Description': 'Unique tag like AST-VIT-0130. If empty, the system automatically assigns AST-VIT-XXXX.', 'Required?': 'Recommended' },
  { 'Column / Field': 'User Name', 'Description': 'Custodian full name. If not assigned, put "Unassigned" or "N/A".', 'Required?': 'Optional' },
  { 'Column / Field': 'Emp. Code', 'Description': 'Employee ID (e.g. VIT-1001). For stock hardware, put "N/A" or leave empty.', 'Required?': 'Optional' },
  { 'Column / Field': 'Department', 'Description': 'Department e.g. IT, Production, Accounts, HRD, Quality Lab, Admin, etc.', 'Required?': 'Recommended' },
  { 'Column / Field': 'System Type', 'Description': 'Laptop, Desktop, Server, Network Switch, Matrix IP Phone, Printer, Tablet, Peripherals, etc.', 'Required?': 'Yes' },
  { 'Column / Field': 'System Brand', 'Description': 'Device manufacturer: Dell, HP, Lenovo, Cisco, Matrix, Logitech, Apple, etc.', 'Required?': 'Yes' },
  { 'Column / Field': 'Model No.', 'Description': 'Model name/number: Latitude 5440, ProDesk 400, SPARSH VP210, etc.', 'Required?': 'Yes' },
  { 'Column / Field': 'Serial Number', 'Description': 'Hardware serial number. If accessory or item has no serial, type "N/A" (the system safely handles N/A without duplicate errors).', 'Required?': 'Yes (or N/A)' },
  { 'Column / Field': 'SAP ID', 'Description': 'Employee SAP user ID. Decoupled from hardware (belongs to the custodian).', 'Required?': 'Optional' },
  { 'Column / Field': 'Windows / OS', 'Description': 'Operating system e.g. Windows 11 Pro 64-bit, Linux, Embedded Firmware, or N/A.', 'Required?': 'Optional' },
  { 'Column / Field': 'Processor / RAM / HDD', 'Description': 'Hardware technical specs e.g. Core i5, 16 GB, 512 GB SSD. If peripheral, put N/A.', 'Required?': 'Optional' },
  { 'Column / Field': 'Mobiles, Accessories & Other', 'Description': 'Included accessories e.g. Laptop Bag, Power Adapter, Mouse, UPS, etc.', 'Required?': 'Optional' },
];

/**
 * Generates and downloads a multi-sheet Excel (.xlsx) inward template
 */
export function downloadInwardExcelTemplate({
  filename = 'Inward_Assets_Upload_Template.xlsx',
  includeSamples = true,
} = {}) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Blank Upload Template (ready for data entry)
  const wsTemplate = XLSX.utils.json_to_sheet([], { header: MASTER_38_COLUMNS });
  wsTemplate['!cols'] = MASTER_38_COLUMNS.map((col) => ({ wch: Math.max(col.length + 4, 18) }));
  XLSX.utils.book_append_sheet(wb, wsTemplate, 'Inward_Upload_Template');

  // Sheet 2: Realistic Sample Records
  if (includeSamples) {
    const wsSample = XLSX.utils.json_to_sheet(SAMPLE_MASTER_ROWS, { header: MASTER_38_COLUMNS });
    wsSample['!cols'] = MASTER_38_COLUMNS.map((col) => ({ wch: Math.max(col.length + 4, 20) }));
    XLSX.utils.book_append_sheet(wb, wsSample, 'Sample_Data_Examples');
  }

  // Sheet 3: Field Guide & Instructions
  const wsInstructions = XLSX.utils.json_to_sheet(INWARD_INSTRUCTIONS);
  wsInstructions['!cols'] = [{ wch: 30 }, { wch: 80 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions_and_Guide');

  XLSX.writeFile(wb, filename);
}

/**
 * Generates and downloads a blank CSV template
 */
export function downloadInwardCSVTemplate({
  filename = 'Inward_Assets_Upload_Template.csv',
  includeSample = false,
} = {}) {
  const rows = includeSample ? [SAMPLE_MASTER_ROWS[0]] : [];
  const ws = XLSX.utils.json_to_sheet(rows, { header: MASTER_38_COLUMNS });
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}


// ==========================================
// EMPLOYEE / USER ROSTER TEMPLATE DEFINITIONS
// ==========================================

export const EMPLOYEE_COLUMNS = [
  'Employee ID',
  'Full Name',
  'SAP ID',
  'Email Address',
  'Department',
  'Plant Location',
  'Designation',
  'Phone',
  'Status',
];

export const SAMPLE_EMPLOYEE_ROWS = [
  {
    'Employee ID': 'VIT-1051',
    'Full Name': 'Ramesh Kumar',
    'SAP ID': 'SAP-IT-01',
    'Email Address': 'ramesh.kumar@vitromed.com',
    'Department': 'IT',
    'Plant Location': 'Vitromed',
    'Designation': 'Network Specialist',
    'Phone': '9876543210',
    'Status': 'Active',
  },
  {
    'Employee ID': 'VIT-1052',
    'Full Name': 'Priya Sharma',
    'SAP ID': 'SAP-ACC-04',
    'Email Address': 'priya.sharma@vitromed.com',
    'Department': 'Accounts',
    'Plant Location': 'Vitromed',
    'Designation': 'Senior Accountant',
    'Phone': '9876543211',
    'Status': 'Active',
  },
  {
    'Employee ID': 'BIO-1001',
    'Full Name': 'Amit Verma',
    'SAP ID': 'SAP-PROD-09',
    'Email Address': 'amit.verma@biotech.com',
    'Department': 'Production',
    'Plant Location': 'Biotech',
    'Designation': 'Production Supervisor',
    'Phone': '9876543212',
    'Status': 'Active',
  },
  {
    'Employee ID': 'VIT-1054',
    'Full Name': 'Sneha Patel',
    'SAP ID': 'SAP-HR-02',
    'Email Address': 'sneha.patel@vitromed.com',
    'Department': 'HRD',
    'Plant Location': 'Vitromed',
    'Designation': 'HR Officer',
    'Phone': '9876543213',
    'Status': 'Active',
  },
  {
    'Employee ID': 'BIO-1002',
    'Full Name': 'Rajesh Joshi',
    'SAP ID': 'SAP-QA-03',
    'Email Address': 'rajesh.joshi@biotech.com',
    'Department': 'Quality Control',
    'Plant Location': 'Biotech',
    'Designation': 'QC Inspector',
    'Phone': '9876543214',
    'Status': 'Active',
  },
];

export const EMPLOYEE_INSTRUCTIONS = [
  { 'Column / Field': 'Employee ID', 'Description': 'Unique Employee Code (e.g. VIT-1051, BIO-1001). If left blank or N/A, the system auto-assigns next ID.', 'Required?': 'Recommended' },
  { 'Column / Field': 'Full Name', 'Description': 'First and Last name of the staff member.', 'Required?': 'Yes' },
  { 'Column / Field': 'SAP ID', 'Description': 'Custodian SAP user account ID (e.g. SAP-IT-01).', 'Required?': 'Optional' },
  { 'Column / Field': 'Email Address', 'Description': 'Official corporate email. If empty, the system generates an email from the employee name.', 'Required?': 'Recommended' },
  { 'Column / Field': 'Department', 'Description': 'e.g. IT, Production, Accounts, HRD, Quality Control, Administration, etc.', 'Required?': 'Recommended' },
  { 'Column / Field': 'Plant Location', 'Description': 'Must be "Vitromed" or "Biotech" (or your registered company site).', 'Required?': 'Recommended' },
  { 'Column / Field': 'Designation', 'Description': 'Job title e.g. Senior Accountant, Software Engineer, QC Inspector, etc.', 'Required?': 'Optional' },
  { 'Column / Field': 'Phone', 'Description': 'Contact / Mobile number or intercom extension.', 'Required?': 'Optional' },
  { 'Column / Field': 'Status', 'Description': 'Must be "Active" or "Inactive" (defaults to "Active").', 'Required?': 'Optional' },
];

/**
 * Downloads Employee Excel Template (.xlsx)
 */
export function downloadEmployeeExcelTemplate({
  filename = 'Vitromed_Bulk_Employees_Template.xlsx',
  includeSamples = true,
} = {}) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Blank Upload Sheet
  const wsTemplate = XLSX.utils.json_to_sheet([], { header: EMPLOYEE_COLUMNS });
  wsTemplate['!cols'] = EMPLOYEE_COLUMNS.map((col) => ({ wch: Math.max(col.length + 5, 20) }));
  XLSX.utils.book_append_sheet(wb, wsTemplate, 'Employee_Upload_Template');

  // Sheet 2: Samples
  if (includeSamples) {
    const wsSample = XLSX.utils.json_to_sheet(SAMPLE_EMPLOYEE_ROWS, { header: EMPLOYEE_COLUMNS });
    wsSample['!cols'] = EMPLOYEE_COLUMNS.map((col) => ({ wch: Math.max(col.length + 5, 22) }));
    XLSX.utils.book_append_sheet(wb, wsSample, 'Sample_Data_Examples');
  }

  // Sheet 3: Field Guide
  const wsGuide = XLSX.utils.json_to_sheet(EMPLOYEE_INSTRUCTIONS);
  wsGuide['!cols'] = [{ wch: 22 }, { wch: 75 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Instructions_and_Guide');

  XLSX.writeFile(wb, filename);
}

/**
 * Downloads Employee CSV Template (.csv)
 */
export function downloadEmployeeCSVTemplate({
  filename = 'Vitromed_Bulk_Employees_Template.csv',
  includeSample = true,
} = {}) {
  const rows = includeSample ? SAMPLE_EMPLOYEE_ROWS : [];
  const ws = XLSX.utils.json_to_sheet(rows, { header: EMPLOYEE_COLUMNS });
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
