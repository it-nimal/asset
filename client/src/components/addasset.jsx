import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Download,
  FileText,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Plus,
  ShieldCheck,
  Layers,
  Laptop,
  Server,
  Network,
  Printer,
  Monitor,
  Smartphone,
  Zap,
  Package,
  Sparkles,
  User,
  X,
  Tag,
  Cpu,
  Check,
  Receipt,
  EyeOff,
  Search,
  Video,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  ListChecks,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from './common/Toast';
import { useAuth } from '../context/AuthContext';
import { COMPANY_DEPARTMENTS, COMPANY_PLANTS } from '../constants/organization';
import { isNetworkDevice } from '../constants/specifications';
import { downloadInwardExcelTemplate } from '../utils/excelTemplate';
import { generateNextDepartmentAssetTag } from '../utils/assetTag';
import BulkImportExportModal from './assets/BulkImportExportModal';

// ASSET CATEGORIES CONFIGURATION
const ASSET_CATEGORIES = [
  {
    id: 'computing',
    name: 'Computers & Laptops',
    icon: Laptop,
    badgeColor: '#818cf8',
    defaultType: 'Laptop',
    types: ['Laptop', 'Desktop', 'All in One Desktop', 'Workstation'],
    popularMakes: ['Dell', 'HP', 'Lenovo', 'Apple', 'Asus', 'Acer', 'Other'],
  },
  {
    id: 'servers',
    name: 'Enterprise Servers',
    icon: Server,
    badgeColor: '#38bdf8',
    defaultType: 'Server',
    types: ['Server', 'Storage Server / NAS', 'Blade Server'],
    popularMakes: ['Dell PowerEdge', 'HPE ProLiant', 'Lenovo ThinkSystem', 'Supermicro', 'Cisco UCS', 'Other'],
  },
  {
    id: 'network',
    name: 'Network Infrastructure',
    icon: Network,
    badgeColor: '#34d399',
    defaultType: 'Network Switch',
    types: ['Network Switch', 'Router / Gateway', 'Firewall', 'Wireless Access Point', 'PoE Injector / Power Adapter', 'Other'],
    popularMakes: ['Cisco', 'Aruba / HPE', 'TP-Link Omada', 'Ubiquiti UniFi', 'Fortinet', 'Sophos', 'MikroTik', 'D-Link', 'Other'],
  },
  {
    id: 'cctv',
    name: 'CCTV & Surveillance',
    icon: Video,
    badgeColor: '#06b6d4',
    defaultType: 'IP Camera',
    types: ['IP Camera', 'CCTV Camera', 'NVR', 'DVR', 'PoE Switch', 'Surveillance HDD', 'CCTV Power Supply / SMPS', 'CCTV Monitor', 'Other'],
    popularMakes: ['Hikvision', 'CP Plus', 'Dahua', 'Western Digital (Purple)', 'Seagate (SkyHawk)', 'TP-Link', 'Honeywell', 'Other'],
  },
  {
    id: 'printers',
    name: 'Printers & Imaging',
    icon: Printer,
    badgeColor: '#fbbf24',
    defaultType: 'Printer',
    types: ['Printer', 'Scanner', 'Multi-Function Copier', 'Barcode / Label Printer'],
    popularMakes: ['HP LaserJet', 'Canon', 'Epson', 'Brother', 'Zebra', 'TVS Electronics', 'Other'],
  },
  {
    id: 'displays',
    name: 'Monitors & Displays',
    icon: Monitor,
    badgeColor: '#c084fc',
    defaultType: 'Monitor',
    types: ['Monitor', 'Interactive Display / Signage'],
    popularMakes: ['Dell', 'HP', 'Samsung', 'LG', 'ViewSonic', 'BenQ', 'Acer', 'Other'],
  },
  {
    id: 'mobile',
    name: 'Mobile & Handhelds',
    icon: Smartphone,
    badgeColor: '#f472b6',
    defaultType: 'Keypad Phone',
    types: ['Keypad Phone', 'Smartphone', 'Tablet', 'Barcode Terminal / PDA', 'Other'],
    popularMakes: ['Nokia', 'Samsung', 'Jio', 'Itel', 'Lava', 'Micromax', 'Apple', 'Zebra', 'Honeywell', 'Other'],
    popularMakesByDeviceType: {
      'Keypad Phone': ['Nokia', 'Samsung', 'Jio', 'Itel', 'Lava', 'Micromax', 'Karbonn', 'Other'],
      'Smartphone': ['Apple', 'Samsung', 'OnePlus', 'Google Pixel', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'Motorola', 'Other'],
      'Tablet': ['Apple (iPad)', 'Samsung Galaxy Tab', 'Lenovo Tab', 'Xiaomi Pad', 'Realme Pad', 'Other'],
      'Barcode Terminal / PDA': ['Zebra', 'Honeywell', 'Datalogic', 'Newland', 'Urovo', 'Other'],
    },
  },
  {
    id: 'power',
    name: 'Power & Infrastructure',
    icon: Zap,
    badgeColor: '#f87171',
    defaultType: 'UPS / Inverter',
    types: [
      'UPS / Inverter',
      'UPS / Inverter Battery',
      'Battery Bank / Rack',
      'PDU / Power Distribution',
      'Voltage Stabilizer / Servo',
      'Biometric Attendance Device',
      'Power Adapter / SMPS / Charger',
      'Other',
    ],
    popularMakes: ['APC / Schneider', 'Vertiv / Emerson', 'Exide', 'Amaron Quanta', 'Luminous', 'Microtek', 'Eaton', 'eSSL', 'Other'],
    popularMakesByDeviceType: {
      'UPS / Inverter': ['APC / Schneider', 'Vertiv / Emerson', 'Eaton', 'Microtek', 'Luminous', 'Delta', 'Numeric / Legrand', 'CyberPower', 'Other'],
      'UPS / Inverter Battery': ['Exide', 'Amaron Quanta', 'Luminous', 'Microtek', 'Rocket', 'Livguard', 'Okaya', 'HBL', 'Other'],
      'Battery Bank / Rack': ['APC / Schneider', 'Vertiv / Emerson', 'Numeric / Legrand', 'Exide', 'Custom Fabricated', 'Delta', 'Other'],
      'PDU / Power Distribution': ['APC / Schneider', 'Raritan', 'Server Technology', 'Eaton', 'CyberPower', 'Netrack', 'Legrand', 'D-Link', 'Other'],
      'Voltage Stabilizer / Servo': ['Servomax', 'Consul Neowatt', 'Bluebird', 'Microtek', 'V-Guard', 'Luminous', 'Other'],
      'Biometric Attendance Device': ['eSSL', 'ZKTeco', 'Realtime', 'Mantra', 'Matrix', 'Hikvision', 'Other'],
      'Power Adapter / SMPS / Charger': ['Dell', 'HP', 'Lenovo', 'Mean Well', 'CP Plus', 'Hikvision', 'TP-Link', 'Quantum', 'Portronics', 'Other'],
    },
  },
  {
    id: 'other',
    name: 'Peripherals & Other Hardware',
    icon: Package,
    badgeColor: '#94a3b8',
    defaultType: 'Mouse',
    types: [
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
    popularMakes: ['Logitech', 'Dell', 'HP', 'Lenovo', 'Fingers', 'Samsung', 'Zebronics', 'Portronics', 'Belkin', 'UGREEN', 'Seagate', 'Western Digital', 'Generic', 'Other'],
    popularMakesByDeviceType: {
      'Mouse': ['Logitech', 'Dell', 'HP', 'Lenovo', 'Zebronics', 'Portronics', 'Generic', 'Other'],
      'Keyboard': ['Logitech', 'Dell', 'HP', 'Lenovo', 'Zebronics', 'Portronics', 'Generic', 'Other'],
      'Headphone': ['Fingers', 'Logitech', 'Samsung', 'Jabra', 'Dell', 'HP', 'Zebronics', 'Generic', 'Other'],
      'Power Adapter / Charger': ['Dell', 'HP', 'Lenovo', 'Apple', 'Asus', 'Acer', 'Quantum', 'Fingers', 'Portronics', 'Other'],
      'Display / Video Adapter': ['Honeywell', 'Targus', 'Portronics', 'Belkin', 'UGREEN', 'TP-Link', 'Quantum', 'Other'],
      'USB-C Hub / Multiport Adapter': ['Anker', 'Belkin', 'UGREEN', 'Honeywell', 'Portronics', 'Targus', 'Lenovo', 'Other'],
      'External Storage / Backup Drive': ['Western Digital', 'Seagate', 'SanDisk', 'Transcend', 'Kingston', 'Other'],
      'Webcam / Conference System': ['Logitech', 'Poly', 'Microsoft', 'Hikvision', 'Other'],
      'Projector': ['Epson', 'BenQ', 'Sony', 'Optoma', 'ViewSonic', 'Other'],
    },
  },
];

export const isNAOrDummy = (val) => {
  if (!val || typeof val !== 'string') return true;
  const s = val.trim().toLowerCase();
  if (!s) return true;
  if (['-', '--', '---', 'nil', 'null', 'none', 'unknown', 'not applicable', 'not available'].includes(s)) return true;
  const clean = s.replace(/[^a-z0-9]/g, '');
  if (['na', 'none', 'nil', 'null', 'notapplicable', 'notavailable', 'unknown'].includes(clean)) return true;
  return false;
};

export default function Addasset({
  onAssetCreated,
  dbConnected = true,
  employees = [],
  departments = [],
  locations = [],
  vendors = [],
  assets = [],
}) {
  const { user } = useAuth();
  const toast = useToast();

  // Active Category selection
  const [activeCategory, setActiveCategory] = useState('computing');

  // Auto calculate next sequential department-based Asset Tag (AST-<TYPE>-<DEPT>-<NNN>)
  const [isAssetNoManual, setIsAssetNoManual] = useState(false);

  const calculateNextAssetTag = (
    offset = 0,
    deviceTypeOverride = formData?.deviceType || 'Laptop',
    departmentOverride = formData?.department || COMPANY_DEPARTMENTS[0] || 'IT',
    categoryOverride = activeCategory
  ) =>
    generateNextDepartmentAssetTag({
      deviceType: deviceTypeOverride,
      category: categoryOverride,
      department: departmentOverride,
      existingAssets: assets,
      offset,
    });

  const currentCategory = useMemo(() => {
    return ASSET_CATEGORIES.find((c) => c.id === activeCategory) || ASSET_CATEGORIES[0];
  }, [activeCategory]);

  // Dynamically merge static company standards with loaded database locations & departments
  const plantOptions = useMemo(() => {
    const set = new Set(COMPANY_PLANTS);
    (locations || []).forEach((l) => {
      const name = typeof l === 'object' ? l.name || l.plantName : l;
      if (name && name.trim()) set.add(name.trim());
    });
    return Array.from(set);
  }, [locations]);

  const departmentOptions = useMemo(() => {
    const set = new Set(COMPANY_DEPARTMENTS);
    (departments || []).forEach((d) => {
      const name = typeof d === 'object' ? d.name || d.departmentName || d.deptName : d;
      if (name && name.trim()) set.add(name.trim());
    });
    return Array.from(set);
  }, [departments]);

  const [formData, setFormData] = useState(() => {
    const initialDept = COMPANY_DEPARTMENTS[0] || 'IT';
    return {
    // Core Identity
    assetNo: generateNextDepartmentAssetTag({
      deviceType: 'Laptop',
      category: 'computing',
      department: initialDept,
      existingAssets: assets,
    }),
    quantity: 1,
    serialList: '',
    deviceType: 'Laptop',
    make: '',
    customMake: '',
    model: '',
    sr: '',
    plant: 'Vitromed',
    floorCabin: '',

    // Custody & Status
    status: 'Available', // Available | Assigned | Under Maintenance
    workingCondition: 'Good',
    custodianMode: 'select', // select | manual
    selectedEmpId: '',
    sn: '',
    userStatus: 'Active',
    userName: 'Unassigned',
    empCode: '',
    mailId: '',
    officialNumber: '',
    department: COMPANY_DEPARTMENTS[0] || 'IT',

    // Technical Specs - Computing
    processor: '',
    ramSize: '',
    storage: '',
    osVersion: '',
    windowsType: '',
    windowsKey: '',
    officeSoftware: '',
    officeKey: '',
    mailSoftware: '',
    sapId: '',
    loginUserName: '',
    loginPassword: '',
    antivirus: '',
    escanPolicy: '',
    otherSoftware: '',
    monitorDetails: '',
    monitorSerialNo: '',
    dataBackup: '',
    accessories: '',
    billCopyDate: '',

    // Technical Specs - Server & Infrastructure
    serverCpu: '',
    serverRam: '',
    serverRaid: '',
    serverOs: '',
    managementIp: '',
    rackLocation: '',
    uPosition: '',

    // Technical Specs - Network
    portConfig: '',
    networkRole: '',
    firmwareVersion: '',

    // Technical Specs - Printers & Peripherals
    printTechnology: '',
    printHead: '',
    connectivity: '',
    tonerCartridge: '',
    drumFuserUnit: '',

    // Technical Specs - Monitors & Displays
    screenSize: '',
    resolution: '',
    panelType: '',
    videoPorts: '',

    // Technical Specs - Mobile & Tablets
    imeiNumber: '',
    imeiNumber2: '',
    simType: '',
    batteryCapacity: '',
    mobileOs: '',

    // Network Identity
    hostName: '',
    ipAddress: '',
    macAddress: '',
    vncPassword: '',

    // Procurement & Billing
    poNumber: '',
    billNo: '',
    vendorName: '',
    purchasePrice: '',
    currentValue: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    deliveryDate: new Date().toISOString().split('T')[0],
    warrantyDetails: '',
    warrantyStartDate: new Date().toISOString().split('T')[0],
    warrantyEndDate: '',
    invoiceImage: '',
    remarks: '',

    // Power & Infrastructure Specifics
    upsCapacity: '',
    upsTopology: '',
    upsPhase: '',
    upsFormFactor: '',
    batteryConfig: '',
    backupRuntime: '',
    pduOutlets: '',
    batteryAh: '',
    batteryVoltage: '',
    batteryChemistry: '',
    batteryPackQty: '',
    batteryApplication: '',
    rackEnclosureType: '',
    rackHoldingSlots: '',
    rackDcVoltage: '',
    rackBreakerRating: '',
    pduType: '',
    pduInputCurrent: '',
    pduOutletsCount: '',
    pduMounting: '',
    pduProtection: '',
    stabilizerRating: '',
    stabilizerPhase: '',
    stabilizerInputRange: '',
    stabilizerOutput: '',
    stabilizerCooling: '',
    biometricAuthModes: '',
    biometricCapacity: '',
    biometricConnectivity: '',
    biometricDoorLock: '',
    biometricSensor: '',
    otherPowerType: '',
    otherPowerRating: '',

    // CCTV & Surveillance Specifics
    cctvResolution: '',
    cameraHousing: '',
    cctvChannels: '',
    cctvStorageBays: '',
    cctvPoePorts: '',
    cctvHddCapacity: '',

    // Other Hardware Specifics
    deviceSpecs: '',
    connectivityPorts: '',
    peripheralsList: [],
    pairedWithAssetId: '',
    pairedWithAssetNo: '',
    };
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [createdSuccessAsset, setCreatedSuccessAsset] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [empSearchQuery, setEmpSearchQuery] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [showAllSections, setShowAllSections] = useState(false);
  const [showPassword, setShowPassword] = useState({
    loginPassword: false,
    vncPassword: false,
    windowsKey: false,
    officeKey: false,
  });
  const fileInputRef = useRef(null);

  // Real-time duplicate Serial Number detection (ignoring any N/A, N\A, None, or dummy serials)
  const duplicateAsset = useMemo(() => {
    if (isNAOrDummy(formData.sr)) return null;
    const cleanSr = formData.sr.trim().toLowerCase();
    return assets.find((a) => {
      if (isNAOrDummy(a.sr)) return false;
      return a.sr.trim().toLowerCase() === cleanSr;
    });
  }, [formData.sr, assets]);

  // Real-time duplicate Asset Tag detection (ignoring any dummy tags)
  const duplicateTag = useMemo(() => {
    if (isNAOrDummy(formData.assetNo)) return null;
    const cleanTag = formData.assetNo.trim().toLowerCase();
    return assets.find((a) => {
      if (isNAOrDummy(a.assetNo)) return false;
      return a.assetNo.trim().toLowerCase() === cleanTag;
    });
  }, [formData.assetNo, assets]);

  // Parse multi-unit serial numbers from textarea (comma, space, or newline separated)
  const parsedSerials = useMemo(() => {
    if (!formData.serialList) return [];
    return formData.serialList
      .split(/[\n,;\t]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [formData.serialList]);

  // Auto-fill sequential serial numbers for multi-asset inwarding
  const handleAutoFillSerials = () => {
    const qty = Math.max(1, parseInt(formData.quantity, 10) || 1);
    const baseSr = formData.sr && !isNAOrDummy(formData.sr) ? formData.sr.trim() : null;
    const generated = [];
    for (let i = 0; i < qty; i++) {
      if (baseSr) {
        generated.push(`${baseSr}-${i + 1}`);
      } else {
        generated.push(`SR-${calculateNextAssetTag(i)}`);
      }
    }
    setFormData((prev) => ({ ...prev, serialList: generated.join('\n') }));
    toast.success(`Generated ${qty} sequential serial numbers`, 'Serials Auto-Filled');
  };

  // Warranty Date validation
  const warrantyDateError = useMemo(() => {
    if (!formData.warrantyStartDate || !formData.warrantyEndDate) return false;
    return formData.warrantyEndDate < formData.warrantyStartDate;
  }, [formData.warrantyStartDate, formData.warrantyEndDate]);

  // Searchable employees list
  const filteredEmployees = useMemo(() => {
    if (!empSearchQuery.trim()) return employees;
    const q = empSearchQuery.toLowerCase();
    return employees.filter(
      (e) =>
        (e.name && e.name.toLowerCase().includes(q)) ||
        (e.employeeId && e.employeeId.toLowerCase().includes(q)) ||
        (e.department && e.department.toLowerCase().includes(q)) ||
        (e.email && e.email.toLowerCase().includes(q))
    );
  }, [employees, empSearchQuery]);

  // Switch category
  const handleCategorySelect = (category) => {
    setActiveCategory(category.id);
    setFormData((prev) => ({
      ...prev,
      deviceType: category.defaultType,
      assetNo: isAssetNoManual
        ? prev.assetNo
        : calculateNextAssetTag(0, category.defaultType, prev.department, category.id),
      make: '',
      customMake: '',
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'assetNo') {
      setIsAssetNoManual(Boolean(value.trim()));
      setFormData((prev) => ({ ...prev, assetNo: value }));
      return;
    }
    if (name === 'deviceType') {
      setFormData((prev) => ({
        ...prev,
        deviceType: value,
        assetNo: isAssetNoManual
          ? prev.assetNo
          : calculateNextAssetTag(0, value, prev.department, activeCategory),
        make: '',
        customMake: '',
      }));
      return;
    }
    if (name === 'department') {
      setFormData((prev) => ({
        ...prev,
        department: value,
        assetNo: isAssetNoManual
          ? prev.assetNo
          : calculateNextAssetTag(0, prev.deviceType, value, activeCategory),
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // When custodian employee is selected in 'Assigned' mode
  const handleEmployeeSelect = (empId) => {
    const emp = employees.find((e) => e.employeeId === empId || e._id === empId);
    if (emp) {
      setFormData((prev) => {
        const nextDept = emp.department || prev.department;
        return {
          ...prev,
          selectedEmpId: emp.employeeId,
          userName: emp.name,
          empCode: emp.employeeId,
          sapId: emp.sapId || '',
          mailId: emp.email || '',
          department: nextDept,
          plant: emp.location || prev.plant,
          assetNo: isAssetNoManual
            ? prev.assetNo
            : calculateNextAssetTag(0, prev.deviceType, nextDept, activeCategory),
        };
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        selectedEmpId: '',
        userName: 'Unassigned',
        empCode: '',
        mailId: '',
      }));
    }
  };

  // Image / PDF Attachment Handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Please upload a valid image (JPG, PNG) or PDF document');
      return;
    }

    const maxSize = file.type === 'application/pdf' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`File exceeds size limit (${file.type === 'application/pdf' ? '10MB' : '5MB'}).`);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result;
      setImagePreview(base64Data);
      setFormData((prev) => ({
        ...prev,
        invoiceImage: base64Data,
      }));
      toast.info('Invoice document attached');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setFormData((prev) => ({
      ...prev,
      invoiceImage: '',
    }));
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.info('Invoice document detached');
  };

  // Generate Next Asset Tag
  const handleRegenerateTag = () => {
    setIsAssetNoManual(false);
    setFormData((prev) => ({ ...prev, assetNo: calculateNextAssetTag(0, prev.deviceType, prev.department, activeCategory) }));
    toast.success('Generated sequential asset tag', 'Tag Created');
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const isSimplePeripheral = ['Mouse', 'Keyboard', 'Headphone'].includes(formData.deviceType);
    if (Number(formData.quantity) === 1 && !formData.sr.trim() && !isSimplePeripheral) {
      setCurrentStep(1);
      return toast.error('Serial Number (S/N) is required (or enter N/A)', 'Missing Serial Number');
    }
    if (!formData.model.trim()) {
      setCurrentStep(1);
      return toast.error('Model Name / Series is required', 'Missing Model');
    }
    if (warrantyDateError) {
      return toast.error('Warranty expiration date cannot precede warranty start date', 'Invalid Dates');
    }

    setSubmitting(true);
    const finalMake = formData.make === 'Other' ? formData.customMake : formData.make;
    const finalSr = isNAOrDummy(formData.sr)
      ? (formData.assetNo ? `SR-${formData.assetNo}` : `SR-AST-${Date.now().toString().slice(-6)}`)
      : formData.sr.trim();

    // Build payload according to selected asset type
    const payload = {
      ...formData,
      sr: finalSr,
      category: activeCategory,
      make: finalMake || 'Generic',
      purchasePrice: formData.purchasePrice ? Number(formData.purchasePrice) : 0,
      currentValue: formData.currentValue ? Number(formData.currentValue) : Number(formData.purchasePrice || 0),
      peripheralsList: formData.peripheralsList || [],
      actorName: user?.name || 'IT Admin',
    };

    // Synthesize specialized specifications into core model fields for cross-compatibility
    if (activeCategory === 'servers') {
      payload.processor = formData.serverCpu;
      payload.ramSize = formData.serverRam;
      payload.storage = formData.serverRaid;
      payload.osVersion = formData.serverOs;
      payload.remarks = `[Server] Rack: ${formData.rackLocation}, Pos: ${formData.uPosition}. Mgmt IP: ${formData.managementIp}. ${formData.remarks}`;
    } else if (activeCategory === 'network') {
      payload.ramSize = '';
      payload.storage = formData.portConfig;
      payload.processor = formData.networkRole;
      payload.osVersion = formData.firmwareVersion;
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.accessories = '';
      payload.remarks = `[Network Device] Rack: ${formData.rackLocation}, Pos: ${formData.uPosition}. ${formData.remarks}`;
    } else if (activeCategory === 'cctv') {
      payload.ramSize = '';
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.mailSoftware = '';
      payload.loginUserName = '';
      payload.loginPassword = '';
      payload.antivirus = '';
      payload.pcGroup = 'CCTV';
      if (formData.deviceType === 'NVR' || formData.deviceType === 'DVR') {
        payload.processor = `${formData.cctvChannels || '16 Channels'} • ${formData.cctvPoePorts || 'PoE'}`;
        payload.storage = `${formData.cctvStorageBays || 'SATA Bays'} • ${formData.cctvHddCapacity || 'Storage'}`;
      } else if (formData.deviceType?.includes('HDD') || formData.deviceType?.includes('Storage')) {
        payload.processor = 'Surveillance Storage';
        payload.storage = formData.cctvHddCapacity || formData.storage || '4 TB Surveillance HDD';
      } else if (formData.deviceType?.includes('PoE') || formData.deviceType?.includes('Switch')) {
        payload.processor = 'PoE Switch';
        payload.storage = formData.portConfig || formData.cctvPoePorts || 'PoE Switch Ports';
      } else {
        payload.processor = `${formData.cctvResolution || '4 MP'} • ${formData.cameraHousing || 'Dome'}`;
        payload.storage = formData.cctvPoePorts || 'PoE Powered';
      }
      payload.remarks = `[CCTV & Surveillance] Type: ${formData.deviceType}. ${formData.remarks}`;
    } else if (activeCategory === 'printers') {
      payload.ramSize = '';
      payload.processor = formData.printTechnology;
      payload.storage = formData.tonerCartridge;
      payload.osVersion = formData.connectivity;
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.accessories = formData.accessories || '';
    } else if (activeCategory === 'displays') {
      payload.ramSize = '';
      payload.osVersion = '';
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.accessories = '';
      payload.processor = `${formData.screenSize} • ${formData.panelType}`;
      payload.storage = formData.resolution;
      payload.monitorDetails = `${finalMake} ${formData.model} (${formData.screenSize})`;
      payload.monitorSerialNo = formData.sr;
    } else if (activeCategory === 'mobile') {
      payload.ramSize = '';
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      const isKeypad = (formData.deviceType || '').toLowerCase().includes('keypad') || (formData.deviceType || '').toLowerCase().includes('feature');
      if (isKeypad) {
        payload.processor = `${formData.simType || 'Dual SIM'} • Physical Keypad`;
        payload.storage = formData.screenSize || '2.4" Color Display';
        payload.osVersion = formData.mobileOs || 'Feature OS';
      } else {
        payload.processor = formData.mobileOs;
        payload.storage = formData.screenSize;
        payload.osVersion = formData.mobileOs;
      }
      const imeiList = [];
      if (formData.imeiNumber) imeiList.push(`IMEI 1: ${formData.imeiNumber}`);
      if (formData.imeiNumber2) imeiList.push(`IMEI 2: ${formData.imeiNumber2}`);
      if (formData.batteryCapacity) imeiList.push(`Battery: ${formData.batteryCapacity}`);
      payload.remarks = `[Mobile - ${formData.deviceType}] ${imeiList.join(', ')}. ${formData.remarks}`;
    } else if (activeCategory === 'power') {
      payload.ramSize = '';
      payload.osVersion = '';
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.mailSoftware = '';
      payload.loginUserName = '';
      payload.loginPassword = '';
      payload.antivirus = '';
      payload.accessories = formData.accessories || '';
      const dt = (formData.deviceType || '').toLowerCase();
      const isBattery = dt.includes('battery') && !dt.includes('bank') && !dt.includes('rack');
      const isRack = dt.includes('bank') || dt.includes('rack');
      const isPdu = dt.includes('pdu');
      const isStabilizer = dt.includes('stabilizer') || dt.includes('servo');
      const isBiometric = dt.includes('biometric');
      const isAdapter = dt.includes('adapter') || dt.includes('charger') || dt.includes('smps');

      if (isBattery) {
        payload.processor = [formData.batteryAh, formData.batteryVoltage].filter(Boolean).join(' • ') || 'Battery Unit';
        payload.storage = [formData.batteryChemistry, formData.batteryPackQty].filter(Boolean).join(' • ') || 'Single Unit';
        payload.remarks = `[Power Battery] ${[formData.batteryAh, formData.batteryVoltage, formData.batteryChemistry, formData.batteryPackQty ? `Qty: ${formData.batteryPackQty}` : '', formData.batteryApplication].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else if (isRack) {
        payload.processor = [formData.rackEnclosureType, formData.rackHoldingSlots].filter(Boolean).join(' • ') || 'Battery Bank / Rack';
        payload.storage = [formData.rackDcVoltage, formData.rackBreakerRating].filter(Boolean).join(' • ') || 'DC Bus System';
        payload.remarks = `[Battery Rack] ${[formData.rackEnclosureType, formData.rackHoldingSlots, formData.rackDcVoltage, formData.rackBreakerRating].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else if (isPdu) {
        payload.processor = [formData.pduType, formData.pduInputCurrent].filter(Boolean).join(' • ') || 'Power Distribution Unit';
        payload.storage = [formData.pduOutletsCount, formData.pduMounting].filter(Boolean).join(' • ') || 'Rack PDU';
        payload.remarks = `[PDU] ${[formData.pduType, formData.pduInputCurrent, formData.pduOutletsCount, formData.pduMounting, formData.pduProtection].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else if (isStabilizer) {
        payload.processor = [formData.stabilizerRating, formData.stabilizerPhase].filter(Boolean).join(' • ') || 'Voltage Stabilizer';
        payload.storage = [formData.stabilizerInputRange, formData.stabilizerCooling].filter(Boolean).join(' • ') || 'Servo System';
        payload.remarks = `[Stabilizer/Servo] ${[formData.stabilizerRating, formData.stabilizerPhase, formData.stabilizerInputRange, formData.stabilizerOutput, formData.stabilizerCooling].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else if (isBiometric) {
        payload.processor = [formData.biometricAuthModes, formData.biometricConnectivity].filter(Boolean).join(' • ') || 'Biometric System';
        payload.storage = [formData.biometricCapacity, formData.biometricDoorLock].filter(Boolean).join(' • ') || 'Attendance Device';
        payload.remarks = `[Biometric Device] ${[formData.biometricAuthModes, formData.biometricCapacity, formData.biometricConnectivity, formData.biometricDoorLock, formData.biometricSensor].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else if (isAdapter) {
        payload.processor = formData.deviceSpecs || 'Power Adapter / Charger';
        payload.storage = formData.connectivityPorts || 'Power Supply';
        payload.remarks = `[Power Adapter] ${[formData.deviceSpecs, formData.connectivityPorts].filter(Boolean).join(', ')}. ${formData.remarks}`;
      } else {
        payload.processor = [formData.upsCapacity, formData.upsTopology, formData.upsPhase].filter(Boolean).join(' • ') || 'UPS Power Unit';
        payload.storage = [formData.batteryConfig, formData.backupRuntime ? `Runtime: ${formData.backupRuntime}` : ''].filter(Boolean).join(' • ') || 'Internal Batteries';
        payload.remarks = `[Power/Infrastructure - ${formData.deviceType}] ${[formData.upsCapacity, formData.upsTopology, formData.batteryConfig, formData.backupRuntime ? `Runtime: ${formData.backupRuntime}` : '', formData.pduOutlets ? `Outlets: ${formData.pduOutlets}` : '', formData.upsFormFactor].filter(Boolean).join(', ')}. ${formData.remarks}`;
      }
    } else if (activeCategory === 'other') {
      payload.ramSize = '';
      payload.osVersion = '';
      payload.windowsType = '';
      payload.windowsKey = '';
      payload.officeSoftware = '';
      payload.officeKey = '';
      payload.mailSoftware = '';
      payload.loginUserName = '';
      payload.loginPassword = '';
      payload.antivirus = '';
      payload.accessories = formData.accessories || '';
      payload.processor = formData.deviceSpecs || formData.deviceType || 'Peripheral';
      payload.storage = formData.connectivityPorts || 'Standard I/O';
      payload.osVersion = formData.connectivityPorts || '';
    }

    payload.specifications = {
      activeCategory,
      processor: payload.processor,
      ramSize: payload.ramSize,
      storage: payload.storage,
      osVersion: payload.osVersion,
      screenSize: formData.screenSize,
      resolution: formData.resolution,
      panelType: formData.panelType,
      videoPorts: formData.videoPorts,
      serverCpu: formData.serverCpu,
      serverRam: formData.serverRam,
      serverRaid: formData.serverRaid,
      serverOs: formData.serverOs,
      managementIp: formData.managementIp,
      rackLocation: formData.rackLocation,
      uPosition: formData.uPosition,
      portConfig: formData.portConfig,
      networkRole: formData.networkRole,
      firmwareVersion: formData.firmwareVersion,
      printTechnology: formData.printTechnology,
      printHead: formData.printHead,
      tonerCartridge: formData.tonerCartridge,
      tonerCartridgeModel: formData.tonerCartridge,
      drumFuserUnit: formData.drumFuserUnit,
      connectivity: formData.connectivity,
      imeiNumber: formData.imeiNumber,
      mobileOs: formData.mobileOs,
      upsCapacity: formData.upsCapacity,
      batteryConfig: formData.batteryConfig,
      backupRuntime: formData.backupRuntime,
      pduOutlets: formData.pduOutlets,
      biometricSensor: formData.biometricSensor,
      deviceSpecs: formData.deviceSpecs,
      connectivityPorts: formData.connectivityPorts,
      ...(formData.pairedWithAssetId ? { pairedWithAssetId: formData.pairedWithAssetId } : {}),
      ...(formData.pairedWithAssetNo ? { pairedWithAssetNo: formData.pairedWithAssetNo } : {}),
    };

    const qty = Math.max(1, parseInt(formData.quantity, 10) || 1);

    try {
      if (qty > 1) {
        const serials = parsedSerials;
        const createdList = [];

        for (let i = 0; i < qty; i++) {
          const itemTag = calculateNextAssetTag(i);
          let itemSr = serials[i];
          if (!itemSr || isNAOrDummy(itemSr)) {
            itemSr = formData.sr && !isNAOrDummy(formData.sr) ? `${formData.sr.trim()}-${i + 1}` : `SR-${itemTag}`;
          }
          const itemPayload = {
            ...payload,
            assetNo: itemTag,
            sr: itemSr,
          };
          const res = await api.createAsset(itemPayload);
          if (res.success) {
            createdList.push(res.data || itemPayload);
          }
        }

        toast.success(
          `Successfully inwarded ${createdList.length} assets (${calculateNextAssetTag(0)} to ${calculateNextAssetTag(qty - 1)})!`,
          'Bulk Assets Inwarded'
        );
        setCreatedSuccessAsset({
          ...(createdList[0] || payload),
          assetNo: `${calculateNextAssetTag(0)} — ${calculateNextAssetTag(qty - 1)} (${createdList.length} Units)`,
          sr: serials.length > 0 ? `${serials.slice(0, 2).join(', ')}${serials.length > 2 ? `... (+${serials.length - 2} more)` : ''}` : `SR-${calculateNextAssetTag(0)}...`,
        });
        setShowReviewModal(false);

        if (onAssetCreated) onAssetCreated();
      } else {
        const result = await api.createAsset(payload);

        if (result.success) {
          toast.success(
            `Asset "${finalMake} ${formData.model}" (Tag: ${payload.assetNo || payload.sr}) inwarded successfully!`,
            'Asset Inwarded'
          );
          setCreatedSuccessAsset(result.data || payload);
          setShowReviewModal(false);

          if (onAssetCreated) onAssetCreated();
        }
      }
    } catch (err) {
      toast.error(err.message, 'Inwarding Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInwardNext = () => {
    setCreatedSuccessAsset(null);
    setShowReviewModal(false);
    setIsAssetNoManual(false);
    setFormData((prev) => ({
      ...prev,
      quantity: 1,
      serialList: '',
      assetNo: calculateNextAssetTag(0, prev.deviceType, prev.department, activeCategory),
      make: '',
      customMake: '',
      model: '',
      sr: '',
      status: 'Available',
      userName: 'Unassigned',
      selectedEmpId: '',
      empCode: '',
      mailId: '',
      processor: '',
      ramSize: '',
      storage: '',
      osVersion: '',
      windowsKey: '',
      officeSoftware: '',
      antivirus: '',
      accessories: '',
      serverCpu: '',
      serverRam: '',
      serverRaid: '',
      serverOs: '',
      portConfig: '',
      networkRole: '',
      firmwareVersion: '',
      printTechnology: '',
      printHead: '',
      tonerCartridge: '',
      drumFuserUnit: '',
      connectivity: '',
      screenSize: '',
      resolution: '',
      batteryAh: '',
      batteryVoltage: '',
      batteryChemistry: '',
      batteryPackQty: '',
      cctvResolution: '',
      cameraHousing: '',
      cctvChannels: '',
      cctvStorageBays: '',
      cctvPoePorts: '',
      cctvHddCapacity: '',
      deviceSpecs: '',
      connectivityPorts: '',
      billNo: '',
      vendorName: '',
      purchasePrice: '',
      warrantyDetails: '',
      peripheralsList: [],
      pairedWithAssetId: '',
      pairedWithAssetNo: '',
      invoiceImage: '',
      remarks: '',
    }));
    setImagePreview(null);
    setCurrentStep(1);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const INWARD_STEPS = [
    { id: 1, title: 'Identity & Placement', short: 'Identity', done: Boolean(formData.make && formData.model.trim() && formData.sr.trim()) },
    { id: 2, title: 'Technical Specs', short: 'Specs', done: Boolean(formData.processor || formData.serverCpu || formData.portConfig || formData.printTechnology || formData.screenSize || formData.upsCapacity || formData.deviceSpecs || formData.connectivityPorts) },
    { id: 3, title: 'Status & Custody', short: 'Custody', done: formData.status !== 'Assigned' || (formData.userName && formData.userName !== 'Unassigned') },
    { id: 4, title: 'Procurement & Bill', short: 'Invoice', done: Boolean(formData.billNo || formData.vendorName || formData.warrantyDetails || imagePreview) },
  ];

  const displayMake = (formData.make === 'Other' ? formData.customMake : formData.make) || '';

  return (
    <div className="page-container" style={{ maxWidth: '1280px' }}>
      {/* Clean Page Header & Quick Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
              Inward New Hardware Asset
            </h1>
            <span
              className="badge"
              style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                border: '1px solid var(--status-assigned-border)',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              {currentCategory.name}
            </span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: 0 }}>
            Register single units or batches with automated department tags, tailored specs, and stock provisioning.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-default)',
            }}
          >
            <button
              type="button"
              onClick={() => setShowAllSections(false)}
              className={`btn btn-xs ${!showAllSections ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: '0.74rem' }}
            >
              <ListChecks size={13} />
              <span>Guided Steps</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAllSections(true)}
              className={`btn btn-xs ${showAllSections ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: '0.74rem' }}
            >
              <LayoutList size={13} />
              <span>All Sections</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              downloadInwardExcelTemplate({ filename: 'Inward_Assets_Upload_Template.xlsx', includeSamples: true });
              toast.success('Inward Excel Template downloaded successfully!');
            }}
            className="btn btn-outline btn-sm"
            title="Download official 38-column inward Excel template"
          >
            <Download size={14} />
            <span>Excel Template</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="btn btn-secondary btn-sm"
            title="Upload spreadsheet to bulk inward multiple assets"
          >
            <FileSpreadsheet size={14} color="var(--primary)" />
            <span>Bulk Import</span>
          </button>
        </div>
      </div>

      {/* SUCCESS CONFIRMATION RECEIPT CARD */}
      {createdSuccessAsset && (
        <div
          className="card"
          style={{
            padding: '1.75rem',
            backgroundColor: 'var(--bg-surface-raised)',
            border: '1.5px solid #10b981',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1.75rem',
            boxShadow: '0 8px 32px rgba(16, 185, 129, 0.15)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Hardware Asset Inwarded Successfully!
                </h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.15rem 0 0 0' }}>
                  The device record and serial number have been verified and posted to master inventory.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={handleInwardNext}
                className="btn btn-primary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
              >
                <Plus size={14} />
                Inward Next Asset
              </button>
              {onAssetCreated && (
                <button
                  type="button"
                  onClick={onAssetCreated}
                  className="btn btn-outline btn-sm"
                >
                  View in Master Asset List
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Asset Tag</div>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#38bdf8', fontFamily: 'monospace', marginTop: '0.15rem' }}>
                {createdSuccessAsset.assetNo}
              </div>
            </div>
            <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Serial Number (S/N)</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'monospace', marginTop: '0.15rem' }}>
                {createdSuccessAsset.sr}
              </div>
            </div>
            <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Make & Model</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.15rem' }}>
                {createdSuccessAsset.make} {createdSuccessAsset.model}
              </div>
            </div>
            <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Status & Custody</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: createdSuccessAsset.status === 'Assigned' ? '#38bdf8' : '#34d399', marginTop: '0.15rem' }}>
                {createdSuccessAsset.status} • {createdSuccessAsset.userName || 'Unassigned'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. COMPACT CATEGORY STRIP */}
      <div style={{ marginBottom: '1.1rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '0.55rem',
          }}
        >
          {ASSET_CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.58rem 0.7rem',
                  borderRadius: 'var(--radius-md)',
                  border: isSelected
                    ? `1.5px solid ${cat.badgeColor}`
                    : '1px solid var(--border-default)',
                  backgroundColor: isSelected
                    ? 'var(--primary-light)'
                    : 'var(--bg-surface)',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                  transition: 'all 0.14s ease',
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: `${cat.badgeColor}1a`,
                    color: cat.badgeColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <IconComp size={15} />
                </div>
                <span
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    lineHeight: 1.2,
                  }}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. INTERACTIVE 4-STEP PROGRESS BAR (IN GUIDED MODE) */}
      {!showAllSections && (
        <div
          className="card"
          style={{
            padding: '0.5rem',
            marginBottom: '1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '0.45rem',
            backgroundColor: 'var(--bg-surface-raised)',
          }}
        >
          {INWARD_STEPS.map((st) => {
            const active = currentStep === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setCurrentStep(st.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: active ? '1px solid var(--border-focus)' : '1px solid transparent',
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.14s ease',
                }}
              >
                <span
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    flexShrink: 0,
                    backgroundColor: active
                      ? 'var(--primary)'
                      : st.done
                      ? 'var(--status-available-bg)'
                      : 'var(--bg-surface-elevated)',
                    color: active
                      ? '#ffffff'
                      : st.done
                      ? 'var(--status-available-text)'
                      : 'var(--text-muted)',
                    border: !active && st.done ? '1px solid var(--status-available-border)' : 'none',
                  }}
                >
                  {st.done && !active ? <Check size={12} /> : st.id}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.77rem',
                      fontWeight: active ? 700 : 600,
                      color: active ? 'var(--primary)' : 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {st.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Inward Form & Live Preview */}
      <div className="two-col-responsive" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* SECTION 1: CORE HARDWARE IDENTIFICATION */}
          {(showAllSections || currentStep === 1) && (
          <div className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.15rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={16} color="var(--primary)" />
                <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>1. Hardware Identification & Location</span>
              </div>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: currentCategory.badgeColor,
                  backgroundColor: `${currentCategory.badgeColor}18`,
                  border: `1px solid ${currentCategory.badgeColor}33`,
                  padding: '0.15rem 0.5rem',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                {currentCategory.name}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              {/* Asset Tag / Asset No with Auto-Gen */}
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Asset Tag / Inventory Code</span>
                  <button
                    type="button"
                    onClick={handleRegenerateTag}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#818cf8',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      padding: 0,
                    }}
                  >
                    <Sparkles size={11} />
                    Auto-Generate
                  </button>
                </label>
                <div style={{ position: 'relative' }}>
                  <Tag size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                  <input
                    type="text"
                    name="assetNo"
                    value={formData.assetNo}
                    onChange={handleChange}
                    className="form-control"
                    style={{ paddingLeft: '2rem', fontFamily: 'monospace', fontWeight: 700, color: '#38bdf8' }}
                  />
                </div>
              </div>

              {/* Inward Quantity (Nos) */}
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Quantity (Nos) <span style={{ color: '#f87171' }}>*</span></span>
                  <span style={{ fontSize: '0.7rem', color: Number(formData.quantity) > 1 ? '#38bdf8' : 'var(--text-faint)', fontWeight: Number(formData.quantity) > 1 ? 700 : 500 }}>
                    {Number(formData.quantity) > 1 ? `Multi-Unit Batch (${formData.quantity} Nos)` : 'Single Asset (1 No)'}
                  </span>
                </label>
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    max="100"
                    value={formData.quantity}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontWeight: 800, width: '85px', textAlign: 'center', color: Number(formData.quantity) > 1 ? '#38bdf8' : undefined }}
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                    {[1, 5, 10, 16, 24].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, quantity: q }))}
                        className="btn btn-xs"
                        style={{
                          padding: '0.22rem 0.45rem',
                          fontSize: '0.72rem',
                          fontWeight: Number(formData.quantity) === q ? 700 : 500,
                          backgroundColor: Number(formData.quantity) === q ? 'rgba(56, 189, 248, 0.18)' : 'var(--bg-surface-raised)',
                          color: Number(formData.quantity) === q ? '#38bdf8' : 'var(--text-muted)',
                          border: Number(formData.quantity) === q ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        {q} nos
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Specific Subtype */}
              <div className="form-group">
                <label className="form-label">
                  Device Sub-Type <span style={{ color: '#f87171' }}>*</span>
                </label>
                <select
                  name="deviceType"
                  value={formData.deviceType}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  {currentCategory.types.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Manufacturer / Make */}
              <div className="form-group">
                <label className="form-label">
                  Manufacturer (Make) <span style={{ color: '#f87171' }}>*</span>
                </label>
                <select
                  name="make"
                  value={formData.make}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="">-- Select Manufacturer --</option>
                  {(currentCategory.popularMakesByDeviceType?.[formData.deviceType] || currentCategory.popularMakes || []).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {formData.make === 'Other' && (
                <div className="form-group">
                  <label className="form-label">
                    Specify Custom Make <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="customMake"
                    placeholder="e.g. Ubiquiti, Supermicro, Barcode Systems"
                    value={formData.customMake}
                    onChange={handleChange}
                    className="form-control"
                    required
                  />
                </div>
              )}

              {/* Model Name */}
              <div className="form-group">
                <label className="form-label">
                  Model Name / Series <span style={{ color: '#f87171' }}>*</span>
                </label>
                <input
                  type="text"
                  name="model"
                  placeholder={
                    activeCategory === 'computing'
                      ? 'e.g. Latitude 5430, OptiPlex 7090'
                      : activeCategory === 'servers'
                      ? 'e.g. PowerEdge R750xs, DL380 Gen10'
                      : activeCategory === 'network'
                      ? 'e.g. Catalyst 2960X-24PS-L, UniFi Pro 24'
                      : activeCategory === 'cctv'
                      ? 'e.g. DS-2CD2143G2-I, DS-7616NI-K2/16P, WD40PURZ'
                      : activeCategory === 'printers'
                      ? 'e.g. LaserJet Pro M404dn, ZT230'
                      : 'e.g. UltraSharp U2422H, Galaxy Tab S9'
                  }
                  value={formData.model}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>

              {/* Serial Number with Duplicate Warning */}
              <div className="form-group">
                <label className="form-label">
                  Serial Number (S/N) <span style={{ color: '#f87171' }}>*</span>
                </label>
                <input
                  type="text"
                  name="sr"
                  placeholder="e.g. CN-0XYZ12-12345-ABC"
                  value={formData.sr}
                  onChange={handleChange}
                  className="form-control"
                  style={{
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    borderColor: duplicateAsset ? '#f87171' : undefined,
                  }}
                  required
                />
                {duplicateAsset && (
                  <div
                    style={{
                      marginTop: '0.35rem',
                      padding: '0.4rem 0.65rem',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      color: '#f87171',
                      fontSize: '0.72rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <AlertCircle size={13} style={{ flexShrink: 0 }} />
                    <span>
                      Duplicate S/N detected! Already registered as <strong>{duplicateAsset.assetNo}</strong> ({duplicateAsset.make} {duplicateAsset.model} • {duplicateAsset.status}).
                    </span>
                  </div>
                )}
              </div>

              {/* Multi-Unit Serial Numbers Box */}
              {Number(formData.quantity) > 1 && (
                <div
                  style={{
                    gridColumn: '1 / -1',
                    padding: '0.9rem 1.1rem',
                    backgroundColor: 'rgba(56, 189, 248, 0.08)',
                    border: '1.5px solid rgba(56, 189, 248, 0.3)',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Layers size={14} /> Multi-Asset Batch Inwarding ({formData.quantity} Units)
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px', display: 'block' }}>
                        Sequential asset tags will be generated: <strong style={{ color: '#38bdf8', fontFamily: 'monospace' }}>{calculateNextAssetTag(0)}</strong> through <strong style={{ color: '#38bdf8', fontFamily: 'monospace' }}>{calculateNextAssetTag(Number(formData.quantity) - 1)}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoFillSerials}
                      className="btn btn-xs btn-outline"
                      style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#818cf8', borderColor: '#818cf8' }}
                    >
                      <Sparkles size={12} />
                      Auto-Fill Sequential Serials
                    </button>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Paste or Enter Serial Numbers for all {formData.quantity} units (one per line, comma or tab-separated):</span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: parsedSerials.length === Number(formData.quantity) ? '#34d399' : '#fbbf24',
                          backgroundColor: parsedSerials.length === Number(formData.quantity) ? 'rgba(52, 211, 153, 0.12)' : 'rgba(251, 191, 36, 0.12)',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                        }}
                      >
                        {parsedSerials.length} of {formData.quantity} serials provided
                      </span>
                    </label>
                    <textarea
                      name="serialList"
                      rows={Math.min(6, Math.max(2, Math.ceil(Number(formData.quantity) / 2)))}
                      placeholder={`e.g. Paste ${formData.quantity} barcode serials here...\nSN-001\nSN-002\nSN-003...`}
                      value={formData.serialList}
                      onChange={handleChange}
                      className="form-control"
                      style={{ fontFamily: 'monospace', fontSize: '0.78rem', lineHeight: '1.4' }}
                    />
                  </div>
                  {parsedSerials.length > 0 && parsedSerials.length < Number(formData.quantity) && (
                    <div style={{ fontSize: '0.72rem', color: '#fbbf24' }}>
                      ℹ️ You entered {parsedSerials.length} serials. The remaining {Number(formData.quantity) - parsedSerials.length} units will be assigned sequential serial numbers automatically.
                    </div>
                  )}
                </div>
              )}

              {/* Plant / Facility */}
              <div className="form-group">
                <label className="form-label">Stationed Facility / Plant</label>
                <select
                  name="plant"
                  value={formData.plant}
                  onChange={handleChange}
                  className="form-select"
                >
                  {plantOptions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">Assigned Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="form-select"
                >
                  {departmentOptions.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Floor / Cabin */}
              <div className="form-group">
                <label className="form-label">Floor / Cabin Placement</label>
                <input
                  type="text"
                  name="floorCabin"
                  placeholder="e.g. Ground Floor Cabin 4 or Server Room"
                  value={formData.floorCabin}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
            </div>

            {!showAllSections && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)' }}>
                <button type="button" onClick={() => setCurrentStep(2)} className="btn btn-primary btn-sm">
                  <span>Continue to Technical Specs</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
          )}

          {/* SECTION 2: ADAPTIVE TECHNICAL SPECIFICATIONS (DYNAMICALLY MORPHS BY CATEGORY) */}
          {(showAllSections || currentStep === 2) && (
          <div className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.15rem' }}>
              <Cpu size={16} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                2. Technical Specifications ({currentCategory.name})
              </span>
            </div>

            {/* DYNAMIC FIELDS FOR COMPUTING (Laptops / Desktops / Workstations) */}
            {activeCategory === 'computing' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Processor / CPU</label>
                  <input
                    type="text"
                    name="processor"
                    placeholder="e.g. Intel Core i5-12400 / Apple M2"
                    value={formData.processor}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">RAM Memory</label>
                 <select
  name="ramSize"
  value={formData.ramSize}
  onChange={handleChange}
  className="form-control"
>
  <option value="">Select RAM Size</option>
  <option value="4 GB">4 GB</option>
  <option value="8 GB">8 GB</option>
  <option value="12 GB">12 GB</option>
  <option value="16 GB">16 GB</option>
  <option value="24 GB">24 GB</option>
  <option value="32 GB">32 GB</option>
</select>
                </div>

                <div className="form-group">
                  <label className="form-label">Primary Storage</label>
                  <input
                    type="text"
                    name="storage"
                    placeholder="e.g. 512 GB NVMe SSD"
                    value={formData.storage}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Operating System</label>
                  <input
                    type="text"
                    name="osVersion"
                    placeholder="e.g. Windows 11 Pro 64-bit"
                    value={formData.osVersion}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Windows / OS Product Key</label>
                  <input
                    type="text"
                    name="windowsKey"
                    placeholder="e.g. W269N-WFGWX-YVC9B-4J6C9-T83GX"
                    value={formData.windowsKey}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Office Productivity Suite</label>
                  <input
                    type="text"
                    name="officeSoftware"
                    placeholder="e.g. MS Office 2021 Pro Plus"
                    value={formData.officeSoftware}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Antivirus Protection</label>
                  <input
                    type="text"
                    name="antivirus"
                    placeholder="e.g. QuickHeal Total Security"
                    value={formData.antivirus}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                {(formData.deviceType === 'Desktop' || formData.deviceType === 'Workstation') && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Monitor Details (For Desktop)</label>
                      <input
                        type="text"
                        name="monitorDetails"
                        placeholder="e.g. Dell 22-Inch IPS Full HD"
                        value={formData.monitorDetails}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Monitor Serial Number</label>
                      <input
                        type="text"
                        name="monitorSerialNo"
                        placeholder="e.g. CN-0MN123-45678"
                        value={formData.monitorSerialNo}
                        onChange={handleChange}
                        className="form-control"
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* DYNAMIC FIELDS FOR SERVERS */}
            {activeCategory === 'servers' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Server CPU Configuration</label>
                  <input
                    type="text"
                    name="serverCpu"
                    placeholder="e.g. 2x Intel Xeon Silver 4310 24-Core"
                    value={formData.serverCpu}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Server RAM (ECC Registered)</label>
                  <input
                    type="text"
                    name="serverRam"
                    placeholder="e.g. 64 GB / 128 GB ECC DDR4"
                    value={formData.serverRam}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Storage / RAID Array</label>
                  <input
                    type="text"
                    name="serverRaid"
                    placeholder="e.g. 4x 2TB SAS 12G in Hardware RAID 5"
                    value={formData.serverRaid}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Server OS / Hypervisor</label>
                  <input
                    type="text"
                    name="serverOs"
                    placeholder="e.g. VMware ESXi 8.0, Windows Server 2022"
                    value={formData.serverOs}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Out-of-Band Management IP (iDRAC/iLO)</label>
                  <input
                    type="text"
                    name="managementIp"
                    placeholder="e.g. 192.168.10.50"
                    value={formData.managementIp}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontFamily: 'monospace' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Rack Location & U-Position</label>
                  <input
                    type="text"
                    name="rackLocation"
                    placeholder="e.g. Server Room Rack-01 (U12-U14)"
                    value={formData.rackLocation}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>
              </div>
            )}

            {/* DYNAMIC FIELDS FOR NETWORKING */}
            {activeCategory === 'network' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Port & Uplink Configuration</label>
                  <input
                    type="text"
                    name="portConfig"
                    placeholder="e.g. 24-Port Gigabit PoE+ with 4x 10G SFP+"
                    value={formData.portConfig}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Network Layer / Device Role</label>
                  <select
                    name="networkRole"
                    value={formData.networkRole}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="Access Layer Switch">Access Layer Switch (Edge)</option>
                    <option value="Distribution Switch">Distribution / Aggregation Switch</option>
                    <option value="Core Backbone Switch">Core Backbone Switch</option>
                    <option value="Perimeter Firewall">Perimeter UTM Firewall</option>
                    <option value="Wireless Access Point">Enterprise Wi-Fi Access Point</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Firmware / Network OS Version</label>
                  <input
                    type="text"
                    name="firmwareVersion"
                    placeholder="e.g. Cisco IOS-XE 17.6.4"
                    value={formData.firmwareVersion}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Rack Mount Location</label>
                  <input
                    type="text"
                    name="rackLocation"
                    placeholder="e.g. Rack-02, U24"
                    value={formData.rackLocation}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>
              </div>
            )}

            {/* DYNAMIC FIELDS FOR PRINTERS */}
            {activeCategory === 'printers' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Print Technology</label>
                  <input
                    type="text"
                    name="printTechnology"
                    placeholder="e.g. Monochrome Network Laser MFP, Barcode Thermal"
                    value={formData.printTechnology}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Print Head / Imaging Unit</label>
                  <input
                    type="text"
                    name="printHead"
                    placeholder="e.g. Thermal Head 203 dpi / PrecisionCore Head / CIS Scan Head"
                    value={formData.printHead}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Toner / Cartridge / Ribbon Model</label>
                  <input
                    type="text"
                    name="tonerCartridge"
                    placeholder="e.g. HP 88A / Canon 057 / Pantum TL-412HK / Ribbon Roll"
                    value={formData.tonerCartridge}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Drum / Fuser / Rollers / Cutter</label>
                  <input
                    type="text"
                    name="drumFuserUnit"
                    placeholder="e.g. Imaging Drum, Fuser Assembly, Pickup Roller, Platen Roller"
                    value={formData.drumFuserUnit}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Connectivity Interfaces</label>
                  <input
                    type="text"
                    name="connectivity"
                    placeholder="e.g. Ethernet LAN 10/100 + USB 2.0 + Wi-Fi"
                    value={formData.connectivity}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Included Printer Parts & Accessories</label>
                  <input
                    type="text"
                    name="accessories"
                    placeholder="e.g. Print Head, Toner Cartridge, Power Cord, USB Cable, Paper Tray, Ribbon Spindle"
                    value={formData.accessories}
                    onChange={handleChange}
                    className="form-control"
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                    {[
                      'Print Head',
                      'Toner / Ink Cartridge',
                      'Drum Unit',
                      'Fuser Assembly',
                      'Pickup / Platen Roller',
                      'Ribbon Spindle',
                      'Cutter / Peeler',
                      'Power Cord / Adapter',
                      'USB Cable',
                      'LAN Cable',
                      'Paper Tray',
                      'ADF Tray',
                    ].map((part) => {
                      const currentParts = (formData.accessories || '')
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const active = currentParts.some((p) => p.toLowerCase() === part.toLowerCase());
                      return (
                        <button
                          key={part}
                          type="button"
                          onClick={() => {
                            const nextParts = active
                              ? currentParts.filter((p) => p.toLowerCase() !== part.toLowerCase())
                              : [...currentParts, part];
                            setFormData((prev) => ({ ...prev, accessories: nextParts.join(', ') }));
                          }}
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.55rem',
                            borderRadius: '999px',
                            cursor: 'pointer',
                            border: active ? '1px solid var(--primary)' : '1px solid var(--border-default)',
                            backgroundColor: active ? 'var(--primary-light)' : 'var(--bg-surface-raised)',
                            color: active ? 'var(--primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {active ? `✓ ${part}` : `+ ${part}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* DYNAMIC FIELDS FOR MONITORS & DISPLAYS */}
            {activeCategory === 'displays' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Diagonal Screen Size</label>
                  <input
                    type="text"
                    name="screenSize"
                    placeholder="e.g. 24 Inch (60.9 cm)"
                    value={formData.screenSize}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Display Resolution</label>
                  <input
                    type="text"
                    name="resolution"
                    placeholder="e.g. 1920 x 1080 Full HD (1080p)"
                    value={formData.resolution}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Panel Type & Refresh Rate</label>
                  <input
                    type="text"
                    name="panelType"
                    placeholder="e.g. IPS Anti-Glare, 75Hz"
                    value={formData.panelType}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Video Input Ports</label>
                  <input
                    type="text"
                    name="videoPorts"
                    placeholder="e.g. HDMI 1.4, DisplayPort, VGA"
                    value={formData.videoPorts}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>
              </div>
            )}

            {/* DYNAMIC FIELDS FOR MOBILE & TABLETS */}
            {activeCategory === 'mobile' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {formData.deviceType === 'Keypad Phone' ? (
                  <>
                    <div className="form-group">
                      <label className="form-label">SIM Configuration</label>
                      <select
                        name="simType"
                        value={formData.simType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select SIM Configuration --</option>
                        <option value="Dual SIM (4G VoLTE + 2G)">Dual SIM (4G VoLTE + 2G)</option>
                        <option value="Dual SIM (2G GSM)">Dual SIM (2G GSM)</option>
                        <option value="Single SIM (4G VoLTE)">Single SIM (4G VoLTE)</option>
                        <option value="Single SIM (2G)">Single SIM (2G)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Display & Keypad Form Factor</label>
                      <input
                        type="text"
                        name="screenSize"
                        placeholder="e.g. 2.4-inch QVGA Display, Physical T9 Keypad"
                        value={formData.screenSize}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Battery Capacity</label>
                      <input
                        type="text"
                        name="batteryCapacity"
                        placeholder="e.g. 1200 mAh Removable Li-ion"
                        value={formData.batteryCapacity}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Primary IMEI (SIM 1) <span style={{ color: '#f87171' }}>*</span></label>
                      <input
                        type="text"
                        name="imeiNumber"
                        placeholder="e.g. 356789012345678"
                        value={formData.imeiNumber}
                        onChange={handleChange}
                        className="form-control"
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Secondary IMEI (SIM 2 - Dual SIM)</label>
                      <input
                        type="text"
                        name="imeiNumber2"
                        placeholder="e.g. 356789012345679"
                        value={formData.imeiNumber2}
                        onChange={handleChange}
                        className="form-control"
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Included Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Charger Adapter, Removable Battery, Earphones"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="form-group">
                      <label className="form-label">Display & Storage Capacity</label>
                      <input
                        type="text"
                        name="screenSize"
                        placeholder="e.g. 6.5-inch FHD+, 128 GB Storage"
                        value={formData.screenSize}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Mobile OS & Version</label>
                      <input
                        type="text"
                        name="mobileOs"
                        placeholder="e.g. Android 14 (Knox Managed), iPadOS 17"
                        value={formData.mobileOs}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Primary IMEI / Cellular Number</label>
                      <input
                        type="text"
                        name="imeiNumber"
                        placeholder="e.g. 863456041234567"
                        value={formData.imeiNumber}
                        onChange={handleChange}
                        className="form-control"
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Secondary IMEI / eSIM (Optional)</label>
                      <input
                        type="text"
                        name="imeiNumber2"
                        placeholder="e.g. 863456041234568"
                        value={formData.imeiNumber2}
                        onChange={handleChange}
                        className="form-control"
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* DYNAMIC FIELDS FOR POWER & INFRASTRUCTURE */}
            {activeCategory === 'power' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {/* 1. STANDALONE BATTERY */}
                {(formData.deviceType === 'UPS / Inverter Battery' || (formData.deviceType?.toLowerCase().includes('battery') && !formData.deviceType?.toLowerCase().includes('bank') && !formData.deviceType?.toLowerCase().includes('rack'))) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Battery Capacity (Ah Rating)</label>
                      <select
                        name="batteryAh"
                        value={formData.batteryAh}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Battery Ah Rating --</option>
                        <option value="150 Ah Tall Tubular">150 Ah Tall Tubular (Standard Inverter)</option>
                        <option value="200 Ah Tall Tubular">200 Ah Tall Tubular (Heavy Duty)</option>
                        <option value="220 Ah Tall Tubular">220 Ah Tall Tubular (Extended Backup)</option>
                        <option value="100 Ah Tall Tubular">100 Ah Tubular</option>
                        <option value="65 Ah SMF / VRLA">65 Ah SMF / VRLA (Online UPS Bank)</option>
                        <option value="42 Ah SMF / VRLA">42 Ah SMF / VRLA</option>
                        <option value="26 Ah SMF / VRLA">26 Ah SMF / VRLA</option>
                        <option value="18 Ah SMF / VRLA">18 Ah SMF / VRLA</option>
                        <option value="12 Ah SMF / VRLA">12 Ah SMF / VRLA</option>
                        <option value="7.2 Ah SMF / VRLA">7.2 Ah SMF (Desktop UPS Replacement)</option>
                        <option value="Other / Custom Ah">Other / Custom Ah</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Nominal DC Voltage</label>
                      <select
                        name="batteryVoltage"
                        value={formData.batteryVoltage}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Nominal DC Voltage --</option>
                        <option value="12V DC">12V DC (Standard Single Unit)</option>
                        <option value="24V DC">24V DC Unit</option>
                        <option value="48V DC">48V DC Module</option>
                        <option value="6V DC">6V DC Unit</option>
                        <option value="2V DC">2V DC Industrial Cell</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Technology & Chemistry</label>
                      <select
                        name="batteryChemistry"
                        value={formData.batteryChemistry}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Technology / Chemistry --</option>
                        <option value="Tall Tubular Lead-Acid (Deep Cycle)">Tall Tubular Lead-Acid (Deep Cycle)</option>
                        <option value="SMF / VRLA (Sealed Maintenance Free)">SMF / VRLA (Sealed Maintenance Free)</option>
                        <option value="Short Tubular Lead-Acid">Short Tubular Lead-Acid</option>
                        <option value="Gel Electrolyte Deep Cycle">Gel Electrolyte Deep Cycle</option>
                        <option value="Lithium Ferro Phosphate (LiFePO4)">Lithium Ferro Phosphate (LiFePO4)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Pack / Bank Quantity</label>
                      <select
                        name="batteryPackQty"
                        value={formData.batteryPackQty}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Pack Setup --</option>
                        <option value="Single Battery (1 Unit)">Single Battery (1 Unit)</option>
                        <option value="Set of 2 (24V System)">Set of 2 Batteries (24V Inverter)</option>
                        <option value="Set of 4 (48V Bank)">Set of 4 Batteries (48V System)</option>
                        <option value="Bank of 8 Batteries">Bank of 8 Batteries (96V Online UPS)</option>
                        <option value="Bank of 16 Batteries">Bank of 16 Batteries (192V Online UPS)</option>
                        <option value="Bank of 30 Batteries">Bank of 30 Batteries (360V Enterprise UPS)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Battery Application / Purpose</label>
                      <select
                        name="batteryApplication"
                        value={formData.batteryApplication}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Application --</option>
                        <option value="Inverter / Office Power Backup">Inverter / Office Power Backup</option>
                        <option value="Online UPS High-Rate Bank">Online UPS High-Rate Bank</option>
                        <option value="Server Room Central Power">Server Room Central Power</option>
                        <option value="Solar Energy Storage">Solar Energy Storage</option>
                        <option value="EPABX / Fire Alarm Backup">EPABX / Fire Alarm Backup</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Included Battery Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Connecting Leads, Petroleum Jelly, Float Indicators"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 2. BATTERY BANK / RACK */}
                {(formData.deviceType === 'Battery Bank / Rack' || formData.deviceType?.toLowerCase().includes('bank') || (formData.deviceType?.toLowerCase().includes('rack') && activeCategory === 'power')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Rack / Enclosure Type</label>
                      <select
                        name="rackEnclosureType"
                        value={formData.rackEnclosureType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Enclosure Type --</option>
                        <option value="Open Metal Rack (2-Tier)">Open Metal Rack (2-Tier)</option>
                        <option value="Open Metal Rack (3/4-Tier Heavy Duty)">Open Metal Rack (3/4-Tier Heavy Duty)</option>
                        <option value="Enclosed Steel Battery Cabinet (with Lockable Door)">Enclosed Steel Battery Cabinet (with Lockable Door)</option>
                        <option value="Single Battery Trolley (Plastic / MS)">Single Battery Trolley (Plastic / MS)</option>
                        <option value="Double Battery Inverter Trolley">Double Battery Inverter Trolley</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Battery Holding Slots</label>
                      <select
                        name="rackHoldingSlots"
                        value={formData.rackHoldingSlots}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Capacity --</option>
                        <option value="Holds 1-2 Batteries">Holds 1-2 Batteries (Inverter Setup)</option>
                        <option value="Holds 4 Batteries (48V Bank)">Holds 4 Batteries (48V Bank)</option>
                        <option value="Holds 8 Batteries (96V Bank)">Holds 8 Batteries (96V Bank)</option>
                        <option value="Holds 16 Batteries (192V Bank)">Holds 16 Batteries (192V Online UPS)</option>
                        <option value="Holds 30-32 Batteries (360V/384V Bank)">Holds 30-32 Batteries (360V/384V Enterprise UPS)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">DC Bus Voltage</label>
                      <select
                        name="rackDcVoltage"
                        value={formData.rackDcVoltage}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select DC Bus Voltage --</option>
                        <option value="12V / 24V DC">12V / 24V DC</option>
                        <option value="48V DC">48V DC</option>
                        <option value="96V DC">96V DC</option>
                        <option value="192V DC">192V DC</option>
                        <option value="240V DC">240V DC</option>
                        <option value="360V / 384V DC">360V / 384V DC</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">DC Circuit Breaker / Isolator</label>
                      <select
                        name="rackBreakerRating"
                        value={formData.rackBreakerRating}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select DC Protection --</option>
                        <option value="32A DC MCB Isolator">32A DC MCB Isolator</option>
                        <option value="63A DC MCB Isolator">63A DC MCB Isolator</option>
                        <option value="100A DC MCCB Circuit Breaker">100A DC MCCB Circuit Breaker</option>
                        <option value="125A DC MCCB Circuit Breaker">125A DC MCCB Circuit Breaker</option>
                        <option value="160A / 250A Industrial DC Disconnect">160A / 250A Industrial DC Disconnect</option>
                        <option value="None / Direct Copper Busbars">None / Direct Copper Busbars</option>
                      </select>
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Rack Hardware & Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Copper Busbars, Interlink Leads, Acid Trays, Heavy Castor Wheels"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 3. PDU / POWER DISTRIBUTION */}
                {(formData.deviceType === 'PDU / Power Distribution' || formData.deviceType?.toLowerCase().includes('pdu')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">PDU Type & Technology</label>
                      <select
                        name="pduType"
                        value={formData.pduType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select PDU Technology --</option>
                        <option value="Basic PDU (Standard Distribution)">Basic PDU (Standard Distribution)</option>
                        <option value="Metered PDU (Digital LED Ammeter)">Metered PDU (Digital LED Ammeter)</option>
                        <option value="Monitored PDU (IP Network SNMP/Web Managed)">Monitored PDU (IP Network SNMP/Web Managed)</option>
                        <option value="Switched / Smart PDU (Remote Web Outlet Reboot)">Switched / Smart PDU (Remote Web Outlet Reboot)</option>
                        <option value="Automatic Transfer Switch (ATS Dual-Input PDU)">Automatic Transfer Switch (ATS Dual-Input PDU)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Input Power & Amperage</label>
                      <select
                        name="pduInputCurrent"
                        value={formData.pduInputCurrent}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Input Current & Phase --</option>
                        <option value="16A Single Phase (230V - Standard Server Rack)">16A Single Phase (230V - Standard Server Rack)</option>
                        <option value="32A Single Phase (230V - High Density Rack)">32A Single Phase (230V - High Density Rack)</option>
                        <option value="10A Single Phase (Desktop / Network Rack)">10A Single Phase (Desktop / Network Rack)</option>
                        <option value="32A Three Phase (415V - Enterprise Server Row)">32A Three Phase (415V - Enterprise Server Row)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Output Sockets Configuration</label>
                      <input
                        type="text"
                        name="pduOutletsCount"
                        placeholder="e.g. 8x India 3-Pin / 12x IEC C13 + 2x C19 Sockets"
                        value={formData.pduOutletsCount}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Mounting Form Factor</label>
                      <select
                        name="pduMounting"
                        value={formData.pduMounting}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Mounting --</option>
                        <option value="1U Horizontal Rackmount (19&quot; Server Rack)">1U Horizontal Rackmount (19&quot; Server Rack)</option>
                        <option value="2U Horizontal Rackmount">2U Horizontal Rackmount</option>
                        <option value="0U Vertical Rackmount (Rear Upright)">0U Vertical Rackmount (Rear Upright)</option>
                        <option value="Wall / Surface Mount">Wall / Surface Mount</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Circuit Protection</label>
                      <select
                        name="pduProtection"
                        value={formData.pduProtection}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Circuit Protection --</option>
                        <option value="Built-in MCB / Overload Circuit Breaker">Built-in MCB / Overload Circuit Breaker</option>
                        <option value="Surge Protection (MOV) + MCB">Surge Protection (MOV) + MCB</option>
                        <option value="Individual Fuse per Outlet Bank">Individual Fuse per Outlet Bank</option>
                        <option value="Standard Power Switch with Neon Indicator">Standard Power Switch with Neon Indicator</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">PDU Included Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. 19-inch Rack Mount Brackets, Cage Nuts & Screws, Input Cord"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 4. VOLTAGE STABILIZER / SERVO */}
                {(formData.deviceType === 'Voltage Stabilizer / Servo' || formData.deviceType?.toLowerCase().includes('stabilizer') || formData.deviceType?.toLowerCase().includes('servo')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Rating / Capacity (kVA)</label>
                      <select
                        name="stabilizerRating"
                        value={formData.stabilizerRating}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Rating / Capacity --</option>
                        <option value="1 kVA / 2 kVA (Equipment Dedicated)">1 kVA / 2 kVA (Equipment Dedicated)</option>
                        <option value="3 kVA / 5 kVA (Lab / Floor)">3 kVA / 5 kVA (Lab / Floor)</option>
                        <option value="7.5 kVA / 10 kVA (Server Room / Office)">7.5 kVA / 10 kVA (Server Room / Office)</option>
                        <option value="15 kVA / 20 kVA (Facility Power)">15 kVA / 20 kVA (Facility Power)</option>
                        <option value="30 kVA / 50 kVA Industrial Servo">30 kVA / 50 kVA Industrial Servo</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phase Configuration</label>
                      <select
                        name="stabilizerPhase"
                        value={formData.stabilizerPhase}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Phase --</option>
                        <option value="Single Phase (1:1 - 230V AC)">Single Phase (1:1 - 230V AC)</option>
                        <option value="Three Phase Balanced (3:3 - 415V AC)">Three Phase Balanced (3:3 - 415V AC)</option>
                        <option value="Three Phase Unbalanced (3:3 - 415V AC)">Three Phase Unbalanced (3:3 - 415V AC)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Input Voltage Range</label>
                      <select
                        name="stabilizerInputRange"
                        value={formData.stabilizerInputRange}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Input Voltage Window --</option>
                        <option value="160V - 260V AC (Standard Mains Range)">160V - 260V AC (Standard Mains Range)</option>
                        <option value="140V - 280V AC (Wide Range)">140V - 280V AC (Wide Range)</option>
                        <option value="90V - 280V AC (Ultra Wide Range)">90V - 280V AC (Ultra Wide Range)</option>
                        <option value="300V - 460V AC (Three Phase Range)">300V - 460V AC (Three Phase Range)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Output Regulation Accuracy</label>
                      <select
                        name="stabilizerOutput"
                        value={formData.stabilizerOutput}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Output Regulation --</option>
                        <option value="230V AC ± 1% (Precision Servo Controlled)">230V AC ± 1% (Precision Servo Controlled)</option>
                        <option value="230V AC ± 5% (Automatic Relay Type)">230V AC ± 5% (Automatic Relay Type)</option>
                        <option value="415V AC ± 1% (Three Phase Servo)">415V AC ± 1% (Three Phase Servo)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Cooling & Construction</label>
                      <select
                        name="stabilizerCooling"
                        value={formData.stabilizerCooling}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Cooling --</option>
                        <option value="Air Cooled (Copper Wound Transformer)">Air Cooled (Copper Wound Transformer)</option>
                        <option value="Oil Cooled (Heavy Duty Continuous Industrial)">Oil Cooled (Heavy Duty Continuous Industrial)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Accessories / Hardware</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Input/Output Terminal Blocks, Earthing Lead, Floor Stand"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 5. BIOMETRIC ATTENDANCE DEVICE */}
                {(formData.deviceType === 'Biometric Attendance Device' || formData.deviceType?.toLowerCase().includes('biometric')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Authentication Modes</label>
                      <select
                        name="biometricAuthModes"
                        value={formData.biometricAuthModes}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Authentication Modes --</option>
                        <option value="Fingerprint + RFID Smart Card + PIN">Fingerprint + RFID Smart Card + PIN</option>
                        <option value="AI Face Recognition + Fingerprint + RFID Card">AI Face Recognition + Fingerprint + RFID Card</option>
                        <option value="AI Face Recognition + RFID Smart Card">AI Face Recognition + RFID Smart Card</option>
                        <option value="Fingerprint Only">Fingerprint Only</option>
                        <option value="RFID / Proximity Card Only">RFID / Proximity Card Only</option>
                        <option value="Palm Vein / Face Recognition">Palm Vein / Face Recognition</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">User & Log Capacity</label>
                      <select
                        name="biometricCapacity"
                        value={formData.biometricCapacity}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Record Capacity --</option>
                        <option value="1,000 Faces / 3,000 Fingerprints / 100,000 Logs">1,000 Faces / 3,000 Fingerprints / 100,000 Logs</option>
                        <option value="3,000 Fingerprints / 50,000 Logs">3,000 Fingerprints / 50,000 Logs</option>
                        <option value="5,000 Faces / 10,000 Cards / 200,000 Logs">5,000 Faces / 10,000 Cards / 200,000 Logs</option>
                        <option value="500 Users (Basic Branch Attendance)">500 Users (Basic Branch Attendance)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Communication & Network Sync</label>
                      <select
                        name="biometricConnectivity"
                        value={formData.biometricConnectivity}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Communication Interface --</option>
                        <option value="TCP/IP LAN (Ethernet) + USB Host">TCP/IP LAN (Ethernet) + USB Host</option>
                        <option value="Wi-Fi + TCP/IP LAN + USB Host">Wi-Fi + TCP/IP LAN + USB Host</option>
                        <option value="4G SIM Cellular + Wi-Fi + LAN (Remote Site)">4G SIM Cellular + Wi-Fi + LAN (Remote Site)</option>
                        <option value="USB Flash Drive Offline Only">USB Flash Drive Offline Only</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Access Control / Door Lock Control</label>
                      <select
                        name="biometricDoorLock"
                        value={formData.biometricDoorLock}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Access Control --</option>
                        <option value="Door Access Relay (Supports EM Lock, Push Button)">Door Access Relay (Supports EM Lock, Push Button)</option>
                        <option value="Standalone Attendance Only (No Lock Relay)">Standalone Attendance Only (No Lock Relay)</option>
                        <option value="Multi-Door Controller Interface (Wiegand In/Out)">Multi-Door Controller Interface (Wiegand In/Out)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Sensor Technology & Quality</label>
                      <select
                        name="biometricSensor"
                        value={formData.biometricSensor}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Sensor Technology --</option>
                        <option value="Optical Scratch-proof Fingerprint + Visible Light Face Camera">Optical Scratch-proof Fingerprint + Visible Light Face Camera</option>
                        <option value="SilkID Live Fingerprint Sensor (Wet/Dry Finger)">SilkID Live Fingerprint Sensor (Wet/Dry Finger)</option>
                        <option value="Outdoor Weatherproof IP65 Housing">Outdoor Weatherproof IP65 Housing</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Included Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. 12V Power Adapter, Wall Bracket, RFID Sample Cards"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 6. UPS / INVERTER (DEFAULT POWER EQUIPMENT) */}
                {(formData.deviceType === 'UPS / Inverter' || (!formData.deviceType?.toLowerCase().includes('battery') && !formData.deviceType?.toLowerCase().includes('bank') && !formData.deviceType?.toLowerCase().includes('rack') && !formData.deviceType?.toLowerCase().includes('pdu') && !formData.deviceType?.toLowerCase().includes('stabilizer') && !formData.deviceType?.toLowerCase().includes('servo') && !formData.deviceType?.toLowerCase().includes('biometric') && !formData.deviceType?.toLowerCase().includes('adapter') && !formData.deviceType?.toLowerCase().includes('charger') && !formData.deviceType?.toLowerCase().includes('smps') && formData.deviceType !== 'Other')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">UPS Capacity / VA Rating</label>
                      <input
                        type="text"
                        name="upsCapacity"
                        placeholder="e.g. 600 VA / 360W, 1000 VA, 3 kVA Online, 10 kVA Online"
                        value={formData.upsCapacity}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">UPS Topology / Technology</label>
                      <select
                        name="upsTopology"
                        value={formData.upsTopology}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Topology --</option>
                        <option value="Line-Interactive (AVR Voltage Regulation)">Line-Interactive (AVR Voltage Regulation)</option>
                        <option value="Online Double-Conversion (Zero Transfer Time)">Online Double-Conversion (Zero Transfer Time)</option>
                        <option value="Offline / Standby (Standard PC UPS)">Offline / Standby (Standard PC UPS)</option>
                        <option value="Pure Sine Wave Inverter">Pure Sine Wave Inverter</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phase Configuration</label>
                      <select
                        name="upsPhase"
                        value={formData.upsPhase}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Phase --</option>
                        <option value="1-Phase In / 1-Phase Out (1:1 - 230V)">1-Phase In / 1-Phase Out (1:1 - 230V)</option>
                        <option value="3-Phase In / 1-Phase Out (3:1)">3-Phase In / 1-Phase Out (3:1)</option>
                        <option value="3-Phase In / 3-Phase Out (3:3 - 415V)">3-Phase In / 3-Phase Out (3:3 - 415V)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Battery Configuration & Support</label>
                      <select
                        name="batteryConfig"
                        value={formData.batteryConfig}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Battery Setup --</option>
                        <option value="Internal Sealed SMF Batteries">Internal Sealed SMF Batteries</option>
                        <option value="External Battery Bank Supported (Tubular / SMF)">External Battery Bank Supported (Tubular / SMF)</option>
                        <option value="Internal + External Extended Run Pack Support">Internal + External Extended Run Pack Support</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Estimated Backup Runtime</label>
                      <input
                        type="text"
                        name="backupRuntime"
                        placeholder="e.g. 15-20 Minutes @ 70% Load"
                        value={formData.backupRuntime}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Output Sockets / Outlets</label>
                      <input
                        type="text"
                        name="pduOutlets"
                        placeholder="e.g. 4x India 3-Pin + 2x IEC C13 Sockets"
                        value={formData.pduOutlets}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Form Factor</label>
                      <select
                        name="upsFormFactor"
                        value={formData.upsFormFactor}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Form Factor --</option>
                        <option value="Tower">Tower</option>
                        <option value="1U / 2U Rackmount">1U / 2U Rackmount</option>
                        <option value="Rack / Tower Convertible">Rack / Tower Convertible</option>
                        <option value="Wall Mounted">Wall Mounted</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Included Accessories</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Input Power Cord, Output Cords, Battery Link Cable"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 7. POWER ADAPTER / SMPS / CHARGER */}
                {(formData.deviceType === 'Power Adapter / SMPS / Charger' || formData.deviceType?.toLowerCase().includes('adapter') || formData.deviceType?.toLowerCase().includes('charger') || formData.deviceType?.toLowerCase().includes('smps')) && (
                  <>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Adapter Type & Power Rating</label>
                      <input
                        type="text"
                        name="deviceSpecs"
                        placeholder="e.g. 65W USB-C PD 3.0 / 19.5V 3.33A 65W / 12V 5A CCTV SMPS / 24V PoE Injector"
                        value={formData.deviceSpecs}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Connector / Pin Type</label>
                      <input
                        type="text"
                        name="connectivityPorts"
                        placeholder="e.g. Type-C, 4.5mm Blue Pin, 7.4mm Barrel, DC Jack 5.5x2.1mm"
                        value={formData.connectivityPorts}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Included Accessories / Cables</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. 3-Pin AC Power Cord, Detachable Cable, Box"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {/* 7. OTHER POWER HARDWARE */}
                {formData.deviceType === 'Other' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Power Equipment Type / Function</label>
                      <input
                        type="text"
                        name="otherPowerType"
                        placeholder="e.g. Solar Inverter, Isolation Transformer, APFC Panel"
                        value={formData.otherPowerType}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Power Rating & Specifications</label>
                      <input
                        type="text"
                        name="otherPowerRating"
                        placeholder="e.g. 5 kVA 415V / 230V 50Hz, 48V DC"
                        value={formData.otherPowerRating}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Accessories & Connectivity</label>
                      <input
                        type="text"
                        name="accessories"
                        placeholder="e.g. Power Cables, Connection Terminals, Mounting Brackets"
                        value={formData.accessories}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* DYNAMIC FIELDS FOR CCTV & SURVEILLANCE */}
            {activeCategory === 'cctv' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {(formData.deviceType === 'IP Camera' || formData.deviceType === 'CCTV Camera' || !['NVR', 'DVR', 'PoE Switch', 'Surveillance HDD', 'CCTV Monitor'].includes(formData.deviceType)) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Sensor Resolution</label>
                      <select
                        name="cctvResolution"
                        value={formData.cctvResolution}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Sensor Resolution --</option>
                        <option value="2 MP (1080p)">2 MP (1080p Full HD)</option>
                        <option value="4 MP (2K Quad HD)">4 MP (2K Quad HD)</option>
                        <option value="5 MP">5 MP Ultra HD</option>
                        <option value="8 MP (4K UHD)">8 MP (4K UHD)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Camera Form Factor / Housing</label>
                      <select
                        name="cameraHousing"
                        value={formData.cameraHousing}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Camera Housing --</option>
                        <option value="Dome (Indoor)">Dome (Indoor Ceilings)</option>
                        <option value="Bullet (Outdoor IP67 Weatherproof)">Bullet (Outdoor IP67 Weatherproof)</option>
                        <option value="PTZ Speed Dome (Pan-Tilt-Zoom)">PTZ Speed Dome (Pan-Tilt-Zoom)</option>
                        <option value="Turret Eyeball Camera">Turret Eyeball Camera</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Power Source & Night Vision</label>
                      <input
                        type="text"
                        name="cctvPoePorts"
                        placeholder="e.g. PoE (802.3af), IR 30m / ColorVu Night Vision"
                        value={formData.cctvPoePorts}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {(formData.deviceType === 'NVR' || formData.deviceType === 'DVR') && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Video Channels</label>
                      <select
                        name="cctvChannels"
                        value={formData.cctvChannels}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Channels --</option>
                        <option value="4 Channels">4 Channels</option>
                        <option value="8 Channels">8 Channels</option>
                        <option value="16 Channels">16 Channels</option>
                        <option value="32 Channels">32 Channels</option>
                        <option value="64 Channels">64 Channels</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">SATA HDD Bays</label>
                      <select
                        name="cctvStorageBays"
                        value={formData.cctvStorageBays}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select SATA HDD Bays --</option>
                        <option value="1 SATA Bay (Up to 8TB)">1 SATA Bay (Up to 8TB)</option>
                        <option value="2 SATA Bays (Up to 16TB)">2 SATA Bays (Up to 16TB)</option>
                        <option value="4 SATA Bays (Up to 32TB)">4 SATA Bays (Up to 32TB)</option>
                        <option value="8 SATA Bays (Up to 64TB)">8 SATA Bays (Up to 64TB)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Built-in PoE Ports / Power</label>
                      <input
                        type="text"
                        name="cctvPoePorts"
                        placeholder="e.g. 16x PoE Ports (Plug & Play) / Non-PoE"
                        value={formData.cctvPoePorts}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Installed Surveillance Storage</label>
                      <input
                        type="text"
                        name="cctvHddCapacity"
                        placeholder="e.g. 2x 4TB WD Purple Surveillance HDD"
                        value={formData.cctvHddCapacity}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {(formData.deviceType?.includes('HDD') || formData.deviceType?.includes('Storage')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Storage Capacity</label>
                      <select
                        name="cctvHddCapacity"
                        value={formData.cctvHddCapacity}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="">-- Select Drive Capacity --</option>
                        <option value="1 TB Surveillance HDD">1 TB Surveillance HDD</option>
                        <option value="2 TB Surveillance HDD">2 TB Surveillance HDD</option>
                        <option value="4 TB Surveillance HDD">4 TB Surveillance HDD</option>
                        <option value="6 TB Surveillance HDD">6 TB Surveillance HDD</option>
                        <option value="8 TB Surveillance HDD">8 TB Surveillance HDD</option>
                        <option value="10 TB Surveillance HDD">10 TB Surveillance HDD</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Drive Series & Form Factor</label>
                      <input
                        type="text"
                        name="cctvStorageBays"
                        placeholder="e.g. 3.5-inch SATA 6Gb/s, 5400 RPM, 64MB Cache"
                        value={formData.cctvStorageBays}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {(formData.deviceType?.includes('PoE') || formData.deviceType?.includes('Switch')) && (
                  <>
                    <div className="form-group">
                      <label className="form-label">PoE Ports & Budget</label>
                      <input
                        type="text"
                        name="portConfig"
                        placeholder="e.g. 8-Port Gigabit PoE+ (120W Budget) + 2x Uplink"
                        value={formData.portConfig}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">PoE Standard & Speed</label>
                      <input
                        type="text"
                        name="networkRole"
                        placeholder="e.g. IEEE 802.3af/at PoE+, 10/100/1000 Mbps"
                        value={formData.networkRole}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                {formData.deviceType === 'CCTV Monitor' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Screen Size & Resolution</label>
                      <input
                        type="text"
                        name="screenSize"
                        placeholder="e.g. 32 Inch LED 1080p Full HD"
                        value={formData.screenSize}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Display Ports / Inputs</label>
                      <input
                        type="text"
                        name="videoPorts"
                        placeholder="e.g. HDMI, VGA, BNC Video In"
                        value={formData.videoPorts}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </>
                )}

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Included CCTV Materials & Accessories</label>
                  <input
                    type="text"
                    name="accessories"
                    placeholder="e.g. Power Adapter, RJ45 Waterproof Cap, Mounting Screws, BNC Connectors, Patch Cord"
                    value={formData.accessories}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>
              </div>
            )}

            {/* DYNAMIC FIELDS FOR OTHER HARDWARE */}
            {activeCategory === 'other' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">
                    {['Mouse', 'Keyboard', 'Headphone'].includes(formData.deviceType) ? 'Key Specs / Sensor / Mic' : 'Hardware Specifications & Features'}
                  </label>
                  <input
                    type="text"
                    name="deviceSpecs"
                    placeholder={
                      formData.deviceType === 'Mouse'
                        ? 'e.g. Optical 1000 DPI, 3-Button Scroll'
                        : formData.deviceType === 'Keyboard'
                        ? 'e.g. Full-Size Spill-Resistant Membrane'
                        : formData.deviceType === 'Headphone'
                        ? 'e.g. Over-Ear Wired Headset with Noise-Cancelling Mic'
                        : formData.deviceType?.toLowerCase().includes('adapter') || formData.deviceType?.toLowerCase().includes('charger')
                        ? 'e.g. 65W USB-C Power Delivery 3.0 / 19.5V 3.33A'
                        : 'e.g. Specs, capacity, interface standards'
                    }
                    value={formData.deviceSpecs}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Connectivity / Interface</label>
                  {['Mouse', 'Keyboard', 'Headphone'].includes(formData.deviceType) ? (
                    <select
                      name="connectivityPorts"
                      value={formData.connectivityPorts}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="">-- Select Interface --</option>
                      <option value="USB Wired">USB Wired</option>
                      <option value="Wireless (2.4GHz Dongle)">Wireless (2.4GHz Dongle)</option>
                      <option value="Bluetooth">Bluetooth Wireless</option>
                      <option value="3.5mm Audio Jack">3.5mm Audio Jack</option>
                      <option value="USB-C">USB Type-C</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      name="connectivityPorts"
                      placeholder={
                        formData.deviceType?.toLowerCase().includes('adapter') || formData.deviceType?.toLowerCase().includes('charger')
                          ? 'e.g. USB Type-C, 4.5mm Blue Pin, 7.4mm Barrel'
                          : 'e.g. USB-C 3.2, HDMI 2.0, DisplayPort 1.4'
                      }
                      value={formData.connectivityPorts}
                      onChange={handleChange}
                      className="form-control"
                    />
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Included Accessories & Cables</label>
                  <input
                    type="text"
                    name="accessories"
                    placeholder="e.g. USB Dongle, 3-Pin Power Cable, Carrying Pouch"
                    value={formData.accessories}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>
              </div>
            )}

            {/* Network Identity & Access Credentials - ONLY for network-capable devices */}
            {isNetworkDevice(formData.deviceType, {
              category: activeCategory,
              connectivity: formData.connectivity || formData.connectivityPorts,
            }) && (
              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                    Network Identity & System Credentials {formData.status !== 'Assigned' ? '(Optional — Typically Configured upon Handover)' : '(Assigned Configuration)'}
                  </div>
                  {formData.status !== 'Assigned' && (
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontStyle: 'italic' }}>
                      Leave blank if storing in stock depot; assign IP when handing over to staff
                    </span>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">Hostname (Optional)</label>
                    <input
                      type="text"
                      name="hostName"
                      placeholder="e.g. ACC-DELL-14"
                      value={formData.hostName}
                      onChange={handleChange}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned IP Address (Optional)</label>
                    <input
                      type="text"
                      name="ipAddress"
                      placeholder="e.g. 192.168.8.150"
                      value={formData.ipAddress}
                      onChange={handleChange}
                      className="form-control"
                      style={{ fontFamily: 'monospace' }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hardware MAC Address (Optional)</label>
                    <input
                      type="text"
                      name="macAddress"
                      placeholder="e.g. 00:1A:2B:3C:4D:5E"
                      value={formData.macAddress}
                      onChange={handleChange}
                      className="form-control"
                      style={{ fontFamily: 'monospace' }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>System Login Password</span>
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => ({ ...p, loginPassword: !p.loginPassword }))}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', padding: 0 }}
                      >
                        {showPassword.loginPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                        <span>{showPassword.loginPassword ? 'Hide' : 'Reveal'}</span>
                      </button>
                    </label>
                    <input
                      type={showPassword.loginPassword ? 'text' : 'password'}
                      name="loginPassword"
                      placeholder="Admin password"
                      value={formData.loginPassword}
                      onChange={handleChange}
                      className="form-control"
                      style={{ fontFamily: 'monospace' }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Remote / VNC Password</span>
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => ({ ...p, vncPassword: !p.vncPassword }))}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', padding: 0 }}
                      >
                        {showPassword.vncPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                        <span>{showPassword.vncPassword ? 'Hide' : 'Reveal'}</span>
                      </button>
                    </label>
                    <input
                      type={showPassword.vncPassword ? 'text' : 'password'}
                      name="vncPassword"
                      placeholder="VNC / Remote access key"
                      value={formData.vncPassword}
                      onChange={handleChange}
                      className="form-control"
                      style={{ fontFamily: 'monospace' }}
                    />
                  </div>
                </div>
              </div>
            )}

            {!showAllSections && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)' }}>
                <button type="button" onClick={() => setCurrentStep(1)} className="btn btn-outline btn-sm">
                  <ChevronLeft size={15} />
                  <span>Back to Identity</span>
                </button>
                <button type="button" onClick={() => setCurrentStep(3)} className="btn btn-primary btn-sm">
                  <span>Continue to Custody</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
          )}

          {/* SECTION 3: INITIAL STATUS & CUSTODIAN PROVISIONING */}
          {(showAllSections || currentStep === 3) && (
          <div className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.15rem' }}>
              <User size={16} color="var(--status-available-accent)" />
              <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>3. Initial Status & Custody Allocation</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Initial Hardware Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="Available">Available in Central Stock Depot</option>
                  <option value="Assigned">Directly Assign to Staff Member</option>
                  <option value="Reserved">Reserved for Upcoming Onboarding</option>
                  <option value="Under QC">Under QC Testing / Burn-in</option>
                  <option value="Under Maintenance">Under Maintenance / Warranty Repair</option>
                  <option value="Damaged">Damaged / Needs Inspection</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Working Condition</label>
                <select
                  name="workingCondition"
                  value={formData.workingCondition}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="New">Brand New / Factory Sealed</option>
                  <option value="Good">Good / Ready for Operation</option>
                  <option value="Fair">Fair / Minor Scratches</option>
                  <option value="Refurbished">OEM Refurbished</option>
                </select>
              </div>
            </div>

            {/* Direct Custodian Allocation Sub-form */}
            {formData.status === 'Assigned' && (
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem',
                  backgroundColor: 'rgba(99, 102, 241, 0.06)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#a5b4fc' }}>
                    Assign Directly to Employee
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, custodianMode: 'select' }))}
                      className={`btn btn-xs ${formData.custodianMode === 'select' ? 'btn-primary' : 'btn-ghost'}`}
                    >
                      From Directory ({employees.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, custodianMode: 'manual' }))}
                      className={`btn btn-xs ${formData.custodianMode === 'manual' ? 'btn-primary' : 'btn-ghost'}`}
                    >
                      Manual Entry
                    </button>
                  </div>
                </div>

                {formData.custodianMode === 'select' ? (
                  <div>
                    {formData.selectedEmpId && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          marginBottom: '0.65rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <CheckCircle2 size={14} color="#10b981" />
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399' }}>
                            Selected Custodian: {formData.userName} ({formData.empCode}) • {formData.department}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEmployeeSelect('')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#f87171',
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Clear Selection
                        </button>
                      </div>
                    )}

                    <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
                      <Search
                        size={13}
                        style={{
                          position: 'absolute',
                          left: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: 'var(--text-faint)',
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Search employee by name, ID badge, or department..."
                        value={empSearchQuery}
                        onChange={(e) => setEmpSearchQuery(e.target.value)}
                        className="form-control"
                        style={{ paddingLeft: '2rem', paddingRight: empSearchQuery ? '2rem' : '0.65rem', fontSize: '0.78rem' }}
                      />
                      {empSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setEmpSearchQuery('')}
                          style={{
                            position: 'absolute',
                            right: '8px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-faint)',
                            padding: '3px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '4px',
                          }}
                          title="Clear search"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    <div className="form-group">
                      <select
                        value={formData.selectedEmpId}
                        onChange={(e) => handleEmployeeSelect(e.target.value)}
                        className="form-select"
                      >
                        <option value="">-- Choose Custodian ({filteredEmployees.length} found) --</option>
                        {filteredEmployees.map((emp) => (
                          <option key={emp._id || emp.employeeId} value={emp.employeeId}>
                            {emp.name} ({emp.employeeId}) • {emp.department} • {emp.location}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">Custodian Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Ramesh Sharma"
                        value={formData.userName === 'Unassigned' ? '' : formData.userName}
                        onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Employee ID Code</label>
                      <input
                        type="text"
                        placeholder="e.g. VIT-1045"
                        value={formData.empCode}
                        onChange={(e) => setFormData({ ...formData, empCode: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Work Email</label>
                      <input
                        type="email"
                        placeholder="ramesh@vitromed.com"
                        value={formData.mailId}
                        onChange={(e) => setFormData({ ...formData, mailId: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Department</label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className="form-select"
                      >
                        {COMPANY_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {['displays', 'power', 'other', 'printers'].includes(activeCategory) && (
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Associate with PC / Laptop (Optional)</label>
                <select
                  value={formData.pairedWithAssetId || formData.pairedWithAssetNo || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setFormData((prev) => ({ ...prev, pairedWithAssetId: '', pairedWithAssetNo: '' }));
                      return;
                    }
                    const pc = (assets || []).find((a) => a._id === val || a.assetNo === val);
                    setFormData((prev) => ({
                      ...prev,
                      pairedWithAssetId: pc?._id || '',
                      pairedWithAssetNo: pc?.assetNo || val,
                    }));
                  }}
                  className="form-select"
                >
                  <option value="">-- Standalone / Not Paired with a PC --</option>
                  {(assets || [])
                    .filter(
                      (a) =>
                        a.category === 'computing' ||
                        ['laptop', 'desktop', 'all in one', 'workstation', 'mini', 'eto machine'].some((t) =>
                          (a.deviceType || '').toLowerCase().includes(t)
                        )
                    )
                    .sort((a, b) => {
                      const aMatch = formData.userName !== 'Unassigned' && a.userName === formData.userName ? 0 : 1;
                      const bMatch = formData.userName !== 'Unassigned' && b.userName === formData.userName ? 0 : 1;
                      if (aMatch !== bMatch) return aMatch - bMatch;
                      return String(a.assetNo || '').localeCompare(String(b.assetNo || ''));
                    })
                    .map((pc) => (
                      <option key={pc._id || pc.assetNo} value={pc._id || pc.assetNo}>
                        {pc.assetNo} • {pc.deviceType} ({pc.make} {pc.model}) — {pc.userName || 'Unassigned'}{pc.hostName ? ` [${pc.hostName}]` : ''}
                      </option>
                    ))}
                </select>
              </div>
            )}

            {!showAllSections && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)' }}>
                <button type="button" onClick={() => setCurrentStep(2)} className="btn btn-outline btn-sm">
                  <ChevronLeft size={15} />
                  <span>Back to Specs</span>
                </button>
                <button type="button" onClick={() => setCurrentStep(4)} className="btn btn-primary btn-sm">
                  <span>Continue to Procurement</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
          )}

          {/* SECTION 4: PROCUREMENT, BILLING & INVOICE DOCUMENT */}
          {(showAllSections || currentStep === 4) && (
          <div className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.15rem' }}>
              <FileText size={16} color="var(--status-pending-accent)" />
              <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>4. Procurement & Invoice Records</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Invoice / Bill Number</label>
                <input
                  type="text"
                  name="billNo"
                  placeholder="e.g. INV-2024-0891"
                  value={formData.billNo}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Supplier / Vendor Name</label>
                <input
                  type="text"
                  name="vendorName"
                  list="vendor-list-options"
                  placeholder="e.g. Softcell Technologies"
                  value={formData.vendorName}
                  onChange={handleChange}
                  className="form-control"
                />
                <datalist id="vendor-list-options">
                  {vendors.map((v) => (
                    <option key={v._id || v.name} value={v.name} />
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <label className="form-label">Purchase Date</label>
                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Warranty Start Date</label>
                <input
                  type="date"
                  name="warrantyStartDate"
                  value={formData.warrantyStartDate}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Warranty Expiration Date</label>
                <input
                  type="date"
                  name="warrantyEndDate"
                  value={formData.warrantyEndDate}
                  onChange={handleChange}
                  className="form-control"
                  style={{ borderColor: warrantyDateError ? '#f87171' : undefined }}
                />
                {warrantyDateError && (
                  <div style={{ marginTop: '0.25rem', color: '#f87171', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertCircle size={12} />
                    <span>Expiration date cannot precede start date.</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Warranty Terms / Coverage</label>
                <input
                  type="text"
                  name="warrantyDetails"
                  placeholder="e.g. 3 Years Comprehensive On-Site OEM"
                  value={formData.warrantyDetails}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
            </div>

            {/* Interactive Invoice Dropzone */}
            <div style={{ marginTop: '1.25rem' }}>
              <label className="form-label">OEM Bill / Invoice Document Scan (Optional)</label>
              {!imagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.75rem 1.5rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-surface-raised)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-focus)';
                    e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-default)';
                    e.currentTarget.style.backgroundColor = 'var(--bg-surface-raised)';
                  }}
                >
                  <Upload size={24} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    Click to browse or drop purchase bill scan
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-faint)', marginTop: '0.2rem' }}>
                    Supports JPG, PNG, WebP images (up to 5MB) and PDF documents (up to 10MB)
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    padding: '1rem',
                    backgroundColor: 'var(--bg-surface-raised)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <Receipt size={18} color="var(--primary)" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                          Bill / Invoice Document Attached
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#059669' }}>
                          Ready to be stored with new hardware asset
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="btn btn-outline btn-xs"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="btn btn-ghost btn-xs"
                        style={{ color: '#ef4444' }}
                      >
                        <Trash2 size={13} />
                        Detach
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail display */}
                  <div
                    style={{
                      maxHeight: '220px',
                      overflow: 'hidden',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.5rem',
                    }}
                  >
                    {imagePreview.startsWith('data:application/pdf') ? (
                      <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                        <FileText size={32} color="var(--primary)" style={{ margin: '0 auto 0.35rem' }} />
                        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>PDF Document Selected</span>
                      </div>
                    ) : (
                      <img
                        src={imagePreview}
                        alt="Bill Preview"
                        style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain', borderRadius: '4px' }}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Remarks / Notes (Optional)</label>
              <input
                type="text"
                name="remarks"
                placeholder="e.g. Received via IT PO, spare stock for Accounts floor"
                value={formData.remarks}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            {!showAllSections && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => setCurrentStep(3)} className="btn btn-outline btn-sm">
                  <ChevronLeft size={15} />
                  <span>Back to Custody</span>
                </button>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" onClick={() => setShowReviewModal(true)} className="btn btn-outline btn-sm" disabled={submitting}>
                    <Eye size={14} />
                    <span>Review Summary</span>
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submitting} style={{ fontWeight: 700 }}>
                    <Check size={14} />
                    <span>{submitting ? 'Recording...' : Number(formData.quantity) > 1 ? `Inward ${formData.quantity} Assets` : 'Confirm & Inward Asset'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          )}

          {/* Form Actions (in All Sections view) */}
          {showAllSections && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="btn btn-outline"
              disabled={submitting}
            >
              <Eye size={15} />
              Review Summary
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ fontWeight: 700 }}
            >
              {submitting ? (
                'Recording into Inventory...'
              ) : (
                <>
                  <Check size={16} />
                  {Number(formData.quantity) > 1 ? `Confirm & Inward ${formData.quantity} Assets (Batch)` : 'Confirm & Inward Asset'}
                </>
              )}
            </button>
          </div>
          )}
        </form>

        {/* STICKY LIVE ASSET PREVIEW & READINESS CARD */}
        <div style={{ position: 'sticky', top: '80px' }}>
          <div
            className="card"
            style={{
              padding: '1.15rem',
              border: '1px solid var(--border-default)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Live Inward Summary
              </span>
              <span
                className="badge"
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  backgroundColor: formData.status === 'Assigned' ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                  color: formData.status === 'Assigned' ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                  border: `1px solid ${formData.status === 'Assigned' ? 'var(--status-assigned-border)' : 'var(--status-available-border)'}`,
                }}
              >
                {formData.status}
              </span>
            </div>

            {/* Asset Identity Card */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: `${currentCategory.badgeColor}1a`,
                  color: currentCategory.badgeColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {React.createElement(currentCategory.icon, { size: 20 })}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.94rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayMake || 'Make'} {formData.model || 'Model Name'}
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {formData.deviceType} • {formData.plant} ({formData.department})
                </div>
              </div>
            </div>

            {/* Tag & Serial Badge */}
            <div
              style={{
                backgroundColor: 'var(--bg-surface-raised)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.65rem 0.8rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                fontSize: '0.76rem',
                marginBottom: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Asset Tag(s):</span>
                <strong style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)', textAlign: 'right' }}>
                  {Number(formData.quantity) > 1
                    ? `${calculateNextAssetTag(0)} — ${calculateNextAssetTag(Number(formData.quantity) - 1)} (${formData.quantity})`
                    : (formData.assetNo || 'Auto')}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Serial (S/N):</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', textAlign: 'right' }}>
                  {Number(formData.quantity) > 1
                    ? (parsedSerials.length > 0 ? `${parsedSerials.length} provided` : `${formData.quantity} auto-serials`)
                    : (formData.sr || 'Pending S/N')}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Custodian:</span>
                <span style={{ color: formData.userName !== 'Unassigned' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, textAlign: 'right' }}>
                  {formData.userName}{formData.empCode ? ` (${formData.empCode})` : ''}
                </span>
              </div>
            </div>

            {/* Readiness Checklist */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', marginBottom: '0.9rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                Inward Readiness
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem' }}>
                {[
                  { label: 'Make & Model specified', ok: Boolean(displayMake && formData.model.trim()), step: 1 },
                  { label: 'Serial Number (or N/A) entered', ok: Boolean(formData.sr.trim()), step: 1 },
                  { label: 'Technical specs / interface', ok: INWARD_STEPS[1].done, step: 2 },
                  { label: 'Custody & status configured', ok: INWARD_STEPS[2].done, step: 3 },
                ].map((chk, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => !showAllSections && setCurrentStep(chk.step)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      background: 'none',
                      border: 'none',
                      padding: '0.15rem 0',
                      cursor: showAllSections ? 'default' : 'pointer',
                      textAlign: 'left',
                      color: chk.ok ? 'var(--status-available-text)' : 'var(--text-muted)',
                      fontWeight: chk.ok ? 600 : 400,
                    }}
                  >
                    <CheckCircle2 size={13} color={chk.ok ? 'var(--status-available-accent)' : 'var(--text-faint)'} />
                    <span>{chk.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Submit Actions in Sticky Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="btn btn-primary"
                style={{ width: '100%', fontWeight: 700 }}
              >
                <Check size={15} />
                <span>
                  {submitting
                    ? 'Recording...'
                    : Number(formData.quantity) > 1
                    ? `Confirm & Inward ${formData.quantity} Assets`
                    : 'Confirm & Inward Asset'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowReviewModal(true)}
                disabled={submitting}
                className="btn btn-outline btn-sm"
                style={{ width: '100%' }}
              >
                <Eye size={14} />
                <span>Review Full Summary</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* REVIEW & CONFIRMATION MODAL */}
      {showReviewModal && (
        <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '660px' }}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} color="var(--primary)" />
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>Review Asset Inward Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="btn btn-ghost btn-icon btn-xs"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.82rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: '6px' }}>
                <strong style={{ color: '#818cf8', display: 'block', marginBottom: '0.25rem' }}>1. Hardware Identification</strong>
                <div><strong>Inward Quantity:</strong> <span style={{ color: '#38bdf8', fontWeight: 700 }}>{formData.quantity} Nos</span> {Number(formData.quantity) > 1 ? `(${calculateNextAssetTag(0)} to ${calculateNextAssetTag(Number(formData.quantity) - 1)})` : ''}</div>
                <div><strong>Asset Tag:</strong> {Number(formData.quantity) > 1 ? `${calculateNextAssetTag(0)} — ${calculateNextAssetTag(Number(formData.quantity) - 1)}` : formData.assetNo}</div>
                <div><strong>Make & Model:</strong> {(formData.make === 'Other' ? formData.customMake : formData.make) || 'Generic'} {formData.model}</div>
                <div><strong>Serial (S/N):</strong> {Number(formData.quantity) > 1 ? (parsedSerials.length > 0 ? `${parsedSerials.length} serials provided` : `Auto-generating for ${formData.quantity} units`) : (formData.sr || 'Auto')}</div>
                <div><strong>Facility & Department:</strong> {formData.plant} • {formData.department}</div>
              </div>

              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: '6px' }}>
                <strong style={{ color: '#38bdf8', display: 'block', marginBottom: '0.25rem' }}>2. Technical Specifications ({currentCategory.name})</strong>
                <div><strong>Device Sub-Type:</strong> {formData.deviceType}</div>
                {activeCategory === 'computing' && (
                  <div><strong>Specs:</strong> {formData.processor} • {formData.ramSize} RAM • {formData.storage} • {formData.osVersion}</div>
                )}
                {activeCategory === 'servers' && (
                  <div><strong>Specs:</strong> {formData.serverCpu} • {formData.serverRam} • {formData.serverRaid}</div>
                )}
                {activeCategory === 'network' && (
                  <div><strong>Config:</strong> {formData.portConfig} • {formData.networkRole}</div>
                )}
                {activeCategory === 'cctv' && (
                  <div><strong>CCTV Config:</strong> {formData.deviceType} • {formData.cctvResolution || formData.cctvChannels || formData.cctvHddCapacity} • {formData.cctvPoePorts || formData.cameraHousing}</div>
                )}
                {activeCategory === 'power' && (
                  <div>
                    <strong>Power Specs:</strong>{' '}
                    {(() => {
                      const dt = (formData.deviceType || '').toLowerCase();
                      if (dt.includes('battery') && !dt.includes('bank') && !dt.includes('rack')) {
                        return `${formData.deviceType} • ${[formData.batteryAh, formData.batteryVoltage, formData.batteryChemistry, formData.batteryPackQty].filter(Boolean).join(' • ')}`;
                      }
                      if (dt.includes('bank') || dt.includes('rack')) {
                        return `${formData.deviceType} • ${[formData.rackEnclosureType, formData.rackHoldingSlots, formData.rackDcVoltage, formData.rackBreakerRating].filter(Boolean).join(' • ')}`;
                      }
                      if (dt.includes('pdu')) {
                        return `${formData.deviceType} • ${[formData.pduType, formData.pduInputCurrent, formData.pduOutletsCount, formData.pduMounting].filter(Boolean).join(' • ')}`;
                      }
                      if (dt.includes('stabilizer') || dt.includes('servo')) {
                        return `${formData.deviceType} • ${[formData.stabilizerRating, formData.stabilizerPhase, formData.stabilizerInputRange, formData.stabilizerCooling].filter(Boolean).join(' • ')}`;
                      }
                      if (dt.includes('biometric')) {
                        return `${formData.deviceType} • ${[formData.biometricAuthModes, formData.biometricCapacity, formData.biometricConnectivity, formData.biometricDoorLock].filter(Boolean).join(' • ')}`;
                      }
                      return `${formData.deviceType} • ${[formData.upsCapacity, formData.upsTopology, formData.backupRuntime].filter(Boolean).join(' • ')}`;
                    })()}
                  </div>
                )}
                {activeCategory === 'mobile' && (
                  <div><strong>Mobile Specs:</strong> {formData.deviceType} • {formData.deviceType === 'Keypad Phone' ? `${formData.simType} • Battery: ${formData.batteryCapacity}` : formData.mobileOs} {formData.imeiNumber ? `• IMEI: ${formData.imeiNumber}` : ''}</div>
                )}
                {formData.peripheralsList && formData.peripheralsList.length > 0 && (
                  <div style={{ marginTop: '0.35rem', color: '#a5b4fc' }}>
                    <strong>Allocated Bundle ({formData.peripheralsList.length} items):</strong>{' '}
                    {formData.peripheralsList.map((p) => {
                      const tag = p.assetTag ? ` [Tag: #${p.assetTag}]` : '';
                      const sn = p.serialNo ? ` (S/N: ${p.serialNo})` : '';
                      return `${p.itemType}${tag} (${p.make || ''} ${p.model || ''})${sn}`;
                    }).join(', ')}
                  </div>
                )}
              </div>

              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: '6px' }}>
                <strong style={{ color: '#10b981', display: 'block', marginBottom: '0.25rem' }}>3. Custody & Status</strong>
                <div><strong>Status:</strong> {formData.status} ({formData.workingCondition})</div>
                <div><strong>Assigned Custodian:</strong> {formData.userName} {formData.empCode ? `(${formData.empCode})` : ''}</div>
              </div>

              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: '6px' }}>
                <strong style={{ color: '#fbbf24', display: 'block', marginBottom: '0.25rem' }}>4. Procurement & Warranty</strong>
                <div><strong>Invoice / Bill:</strong> {formData.billNo || 'N/A'}</div>
                <div><strong>Vendor:</strong> {formData.vendorName || 'N/A'}</div>
                <div><strong>Warranty Coverage:</strong> {formData.warrantyDetails || 'Standard'} (Valid: {formData.warrantyStartDate || 'N/A'} to {formData.warrantyEndDate || 'N/A'})</div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="btn btn-outline btn-sm"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="btn btn-primary btn-sm"
                disabled={submitting}
                style={{ fontWeight: 700 }}
              >
                {submitting ? 'Recording...' : Number(formData.quantity) > 1 ? `Confirm & Inward ${formData.quantity} Assets` : 'Confirm & Inward Asset'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Bulk Inward / Spreadsheet Ingestion Modal */}
      <BulkImportExportModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onImportSuccess={() => {
          if (onAssetCreated) onAssetCreated();
        }}
      />
    </div>
  );
}
