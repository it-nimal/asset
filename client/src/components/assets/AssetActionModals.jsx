import React, { useState } from "react";
import {
  X,
  UserCheck,
  ArrowRightLeft,
  Undo2,
  Laptop,
  Edit3,
  Wrench,
  CheckCircle2,
  Trash2,
  Cpu,
  User,
  Globe,
  Key,
  Receipt,
  Tag,
  FileText,
  Upload,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../common/Toast";
import { COMPANY_DEPARTMENTS, COMPANY_PLANTS } from "../../constants/organization";
import { openAttachmentDocument } from "../../utils/format";
import { hasSoftwareLicensing, hasMachineCredentials } from "../../constants/specifications";

// Modal Wrapper Component
function ModalContainer({ title, icon: Icon, iconColor = "#38bdf8", onClose, children, maxWidth = "540px" }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {Icon && <Icon size={18} color={iconColor} />}
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>{title}</h3>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon btn-xs">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// 1. ASSIGN MODAL
export function AssignModal({ asset, employees = [], departments = [], locations = [], onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState("select");
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [manual, setManual] = useState({
    name: "",
    empCode: "",
    email: "",
    dept: asset.department || COMPANY_DEPARTMENTS[0],
    plant: "Vitromed",
  });
  const [assignedDate, setAssignedDate] = useState(new Date().toISOString().split("T")[0]);
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let target = { ...manual };
    if (mode === "select") {
      const emp = employees.find((e) => e.employeeId === selectedEmpId || e._id === selectedEmpId);
      if (!emp) return toast.error("Please select an employee");
      target = { name: emp.name, empCode: emp.employeeId, email: emp.email, dept: emp.department, plant: emp.location || "Vitromed" };
    }

    setLoading(true);
    try {
      const res = await api.assignAsset(asset._id, {
        userName: target.name,
        empCode: target.empCode,
        mailId: target.email,
        department: target.dept,
        plant: target.plant,
        assignedDate,
        remarks,
        actorName: user?.name || "IT Admin",
      });
      toast.success(`Allocated to ${target.name}!`, "Asset Assigned");
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message, "Assignment Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Assign Hardware Custodian" icon={UserCheck} iconColor="#34d399" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ padding: "0.65rem 0.85rem", backgroundColor: "var(--bg-surface-raised)", borderRadius: "6px", fontSize: "0.82rem" }}>
            <strong>{asset.make} {asset.model}</strong> • Tag: <span style={{ fontFamily: "monospace", color: "#0284c7" }}>#{asset.assetNo || asset.sr}</span>
          </div>

          <div style={{ display: "flex", backgroundColor: "var(--bg-surface-raised)", padding: "2px", borderRadius: "6px" }}>
            <button type="button" onClick={() => setMode("select")} className={`btn btn-sm ${mode === "select" ? "btn-primary" : "btn-ghost"}`} style={{ flex: 1 }}>
              Select Staff Member
            </button>
            <button type="button" onClick={() => setMode("manual")} className={`btn btn-sm ${mode === "manual" ? "btn-primary" : "btn-ghost"}`} style={{ flex: 1 }}>
              Enter Manually
            </button>
          </div>

          {mode === "select" ? (
            <div className="form-group">
              <label className="form-label">Select Employee *</label>
              <select value={selectedEmpId} onChange={(e) => setSelectedEmpId(e.target.value)} required className="form-select">
                <option value="">-- Choose Employee ({employees.length}) --</option>
                {employees.map((emp) => (
                  <option key={emp._id || emp.employeeId} value={emp.employeeId}>
                    {emp.name} ({emp.employeeId || "No ID"}) - {emp.department}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input type="text" required value={manual.name} onChange={(e) => setManual({ ...manual, name: e.target.value })} className="form-control" />
              </div>
              <div className="form-group">
                <label className="form-label">Employee Code</label>
                <input type="text" value={manual.empCode} onChange={(e) => setManual({ ...manual, empCode: e.target.value })} className="form-control" />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Assignment Date</label>
            <input type="date" value={assignedDate} onChange={(e) => setAssignedDate(e.target.value)} className="form-control" />
          </div>

          <div className="form-group">
            <label className="form-label">Remarks / Notes</label>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Condition, handover notes..." className="form-control" rows={2} />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? "Assigning..." : "Assign Custodian"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 2. TRANSFER MODAL
export function TransferModal({ asset, employees = [], departments = [], locations = [], onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split("T")[0]);
  const [transferReason, setTransferReason] = useState("Employee Transfer");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    const emp = employees.find((e) => e.employeeId === selectedEmpId || e._id === selectedEmpId);
    if (!emp) return toast.error("Please select a target employee");

    setLoading(true);
    try {
      const res = await api.transferAsset(asset._id, {
        newUserName: emp.name,
        newEmpCode: emp.employeeId,
        newMailId: emp.email || "",
        newDepartment: emp.department || asset.department,
        newLocation: emp.location || asset.plant,
        transferDate,
        transferReason,
        remarks,
        actorName: user?.name || "IT Admin",
      });
      toast.success(`Custody transferred to ${emp.name}!`, "Asset Transferred");
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message, "Transfer Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Transfer Hardware Custody" icon={ArrowRightLeft} onClose={onClose}>
      <form onSubmit={handleTransfer}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ padding: "0.65rem 0.85rem", backgroundColor: "var(--bg-surface-raised)", borderRadius: "6px", fontSize: "0.82rem" }}>
            Current: <strong>{asset.userName}</strong> ({asset.department} • {asset.plant})
          </div>

          <div className="form-group">
            <label className="form-label">Transfer To *</label>
            <select value={selectedEmpId} onChange={(e) => setSelectedEmpId(e.target.value)} required className="form-select">
              <option value="">-- Choose New Custodian --</option>
              {employees.filter((e) => e.name !== asset.userName).map((emp) => (
                <option key={emp._id || emp.employeeId} value={emp.employeeId}>
                  {emp.name} ({emp.employeeId || "No ID"}) - {emp.department}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Transfer Date</label>
            <input type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} className="form-control" />
          </div>

          <div className="form-group">
            <label className="form-label">Transfer Reason</label>
            <input type="text" value={transferReason} onChange={(e) => setTransferReason(e.target.value)} className="form-control" />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? "Transferring..." : "Complete Handover"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 3. RETURN MODAL
export function ReturnModal({ asset, onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [returnCondition, setReturnCondition] = useState("Good");
  const [returnLocation, setReturnLocation] = useState(asset.plant || "Vitromed");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReturn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.returnAsset(asset._id, {
        returnCondition,
        returnLocation,
        remarks,
        actorName: user?.name || "IT Admin",
      });
      toast.success("Asset returned to inventory pool", "Asset Returned");
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message, "Return Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Return Asset to Inventory" icon={Undo2} iconColor="#fbbf24" onClose={onClose}>
      <form onSubmit={handleReturn}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0 }}>
            Return <strong>{asset.make} {asset.model}</strong> from <strong>{asset.userName}</strong> back to stock.
          </p>

          <div className="form-group">
            <label className="form-label">Return Working Condition</label>
            <select value={returnCondition} onChange={(e) => setReturnCondition(e.target.value)} className="form-select">
              <option value="Good">Good (Ready for Reassignment)</option>
              <option value="Minor Wear">Minor Wear & Tear</option>
              <option value="Needs Repair">Needs Repair / Maintenance</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Stock Location</label>
            <select value={returnLocation} onChange={(e) => setReturnLocation(e.target.value)} className="form-select">
              <option value="Vitromed">Vitromed IT Stockroom</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Return Notes</label>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Physical condition, accessories returned..." className="form-control" rows={2} />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-warning btn-sm" disabled={loading}>{loading ? "Processing..." : "Return to Stock"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 4. COMPREHENSIVE EDIT ASSET MODAL (ALL ASSET FIELDS)
export function EditAssetModal({ asset, assets = [], employees = [], departments = [], locations = [], vendors = [], onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState("hardware"); // hardware | custody | network | software | procurement
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    // 1. Identification & Hardware
    assetNo: asset.assetNo || "",
    sr: asset.sr || "",
    make: asset.make || "",
    model: asset.model || "",
    deviceType: asset.deviceType || "Laptop",
    category: asset.category || "computing",
    processor: asset.processor || "",
    generation: asset.generation || "",
    ramSize: asset.ramSize || "",
    storage: asset.storage || "",
    storageType: asset.storageType || "",
    graphics: asset.graphics || "",
    monitorDetails: asset.monitorDetails || "",
    monitorSerialNo: asset.monitorSerialNo || "",
    accessories: asset.accessories || "",
    workingCondition: asset.workingCondition || "Good",
    dataBackup: asset.dataBackup || "Daily",
    upsCapacity: asset.upsCapacity || "",
    backupRuntime: asset.backupRuntime || "",
    pduOutlets: asset.pduOutlets || "",
    serverCpu: asset.serverCpu || "",
    serverRam: asset.serverRam || "",
    serverRaid: asset.serverRaid || "",
    portConfig: asset.portConfig || "",
    networkRole: asset.networkRole || "",
    printHead: asset.specifications?.printHead || "",
    tonerCartridge: asset.specifications?.tonerCartridgeModel || asset.specifications?.tonerCartridge || asset.storage || "",
    drumFuserUnit: asset.specifications?.drumFuserUnit || "",
    printerConnectivity: asset.specifications?.connectivity || asset.osVersion || "",

    // 2. Custodian & Allocation
    status: asset.status || "Available",
    userName: asset.userName || "Unassigned",
    empCode: asset.empCode || "",
    mailId: asset.mailId || "",
    officialNumber: asset.officialNumber || asset.phone || "",
    department: asset.department || COMPANY_DEPARTMENTS[0],
    plant: asset.plant || "Vitromed",
    assignedDate: asset.assignedDate ? (asset.assignedDate.includes('T') ? asset.assignedDate.split('T')[0] : asset.assignedDate) : "",

    // 3. Network, PC Group & Security
    hostName: asset.hostName || "",
    ipAddress: asset.ipAddress || "",
    macAddress: asset.macAddress || "",
    pcGroup: asset.pcGroup || "Workgroup",
    antivirus: asset.antivirus || "eScan",
    escanPolicy: asset.escanPolicy || "Profile",

    // 4. Operating System, Software & Credentials
    osVersion: asset.osVersion || "",
    windowsType: asset.windowsType || "OPEN OS",
    windowsKey: asset.windowsKey || "",
    officeSoftware: asset.officeSoftware || "",
    officeKey: asset.officeKey || "",
    mailSoftware: asset.mailSoftware || "",
    sapId: asset.sapId || "",
    otherSoftware: asset.otherSoftware || "",
    loginUserName: asset.loginUserName || "",
    loginPassword: asset.loginPassword || "",
    vncPassword: asset.vncPassword || "",

    // 5. Procurement, Billing & Warranty
    billNo: asset.billNo || "",
    billDate: asset.billDate ? (asset.billDate.includes('T') ? asset.billDate.split('T')[0] : asset.billDate) : "",
    billCopyDate: asset.billCopyDate || "",
    invoiceImage: asset.invoiceImage || "",
    warranty: asset.warranty || "",
    vendor: asset.vendor || "",
    poNumber: asset.poNumber || "",
    purchaseCost: asset.purchaseCost || "",
    remarks: asset.remarks || "",
    pairedWithAssetId: asset.specifications?.pairedWithAssetId || "",
    pairedWithAssetNo: asset.specifications?.pairedWithAssetNo || "",
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectEmployee = (empId) => {
    if (!empId) return;
    const emp = (employees || []).find((e) => e.employeeId === empId || e._id === empId);
    if (emp) {
      setForm((prev) => ({
        ...prev,
        userName: emp.name || prev.userName,
        empCode: emp.employeeId || prev.empCode,
        mailId: emp.email || prev.mailId,
        department: emp.department || prev.department,
        plant: emp.location || prev.plant,
        status: prev.status === "Available" ? "Assigned" : prev.status,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.make.trim() || !form.model.trim() || !form.sr.trim()) {
      return toast.error("Make, Model, and Serial Number are required");
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        actorName: user?.name || "IT Admin",
      };
      if (isPrinter) {
        payload.storage = form.tonerCartridge || form.storage;
        payload.specifications = {
          ...(asset.specifications || {}),
          printTechnology: form.processor || asset.specifications?.printTechnology || "",
          printHead: form.printHead || "",
          tonerCartridge: form.tonerCartridge || "",
          tonerCartridgeModel: form.tonerCartridge || "",
          drumFuserUnit: form.drumFuserUnit || "",
          connectivity: form.printerConnectivity || asset.specifications?.connectivity || "",
          printerAccessories: form.accessories || "",
        };
      }
      const res = await api.updateAsset(asset._id, payload);
      toast.success("Asset specifications & details updated successfully", "Asset Updated");
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to save asset modifications", "Update Failed");
    } finally {
      setLoading(false);
    }
  };

  const depts = Array.from(new Set([...COMPANY_DEPARTMENTS, ...(departments || []).map(d => typeof d === 'object' ? d.name || d.deptName : d).filter(Boolean)]));
  const plants = Array.from(new Set([...COMPANY_PLANTS, ...(locations || []).map(l => typeof l === 'object' ? l.name || l.plantName : l).filter(Boolean)]));

  // Determine hardware category & relevant capabilities
  const dt = (form.deviceType || '').toLowerCase();
  const cat = (form.category || '').toLowerCase();

  const isPdu = dt.includes('pdu');
  const isBattery = dt.includes('battery') && !dt.includes('bank') && !dt.includes('rack');
  const isBatteryRack = dt.includes('bank') || dt.includes('rack');
  const isUps = (dt.includes('ups') || dt.includes('inverter')) && !isBattery && !isBatteryRack && !isPdu;
  const isStabilizer = dt.includes('stabilizer') || dt.includes('servo');
  const isBiometric = dt.includes('biometric');
  const isAdapterOrPeripheral =
    dt.includes('mouse') ||
    dt.includes('keyboard') ||
    dt.includes('headphone') ||
    dt.includes('headset') ||
    dt.includes('earphone') ||
    dt.includes('adapter') ||
    dt.includes('charger') ||
    dt.includes('converter') ||
    dt.includes('hub') ||
    dt.includes('dock') ||
    dt.includes('smps') ||
    dt.includes('injector') ||
    dt.includes('projector') ||
    dt.includes('webcam') ||
    dt.includes('drive') ||
    dt.includes('storage') ||
    cat === 'other' ||
    cat === 'other hardware';
  const isPower = (isPdu || isBattery || isBatteryRack || isUps || isStabilizer || isBiometric || cat === 'power' || cat === 'power & infrastructure') && !isAdapterOrPeripheral;

  const isCctv = (dt.includes('cctv') || dt.includes('camera') || dt.includes('nvr') || dt.includes('dvr') || cat === 'cctv' || cat === 'cctv & surveillance') && !isAdapterOrPeripheral;
  const isNetwork = ((dt.includes('switch') || dt.includes('router') || dt.includes('firewall') || dt.includes('access point') || cat === 'network') && !isCctv) && !isAdapterOrPeripheral;
  const isPrinter = (dt.includes('printer') || dt.includes('scanner') || dt.includes('copier') || cat === 'printers' || cat === 'printers & imaging') && !isAdapterOrPeripheral;
  const isDisplay = (dt.includes('monitor') || dt.includes('display') || dt.includes('tv') || dt.includes('screen') || cat === 'displays' || cat === 'monitors & displays') && !isAdapterOrPeripheral;
  const isMobile = (dt.includes('phone') || dt.includes('mobile') || dt.includes('tablet') || dt.includes('keypad') || cat === 'mobile' || cat === 'mobile & handhelds') && !isAdapterOrPeripheral;
  const isServer = dt.includes('server') || cat === 'servers' || cat === 'enterprise servers';
  const isComputing = (dt.includes('laptop') || dt.includes('desktop') || dt.includes('workstation') || dt.includes('pc') || isServer || cat === 'computing' || cat === 'computers & laptops') && !isDisplay && !isPower && !isCctv && !isNetwork && !isPrinter && !isMobile && !isAdapterOrPeripheral;

  const showSoftwareTab = isComputing || hasSoftwareLicensing(form.deviceType, form) || hasMachineCredentials(form.deviceType, form);
  const showNetworkTab = isComputing || isNetwork || isCctv || isServer || Boolean(form.ipAddress || form.hostName || form.macAddress);

  const visibleTabs = [
    { id: "hardware", label: "1. Hardware & Specs", icon: Cpu, color: "#818cf8" },
    { id: "custody", label: "2. Custody & Status", icon: User, color: "#34d399" },
    ...(showNetworkTab ? [{ id: "network", label: "3. Network & Security", icon: Globe, color: "#38bdf8" }] : []),
    ...(showSoftwareTab ? [{ id: "software", label: "4. OS, Software & Login", icon: Key, color: "#f59e0b" }] : []),
    { id: "procurement", label: "Invoice & Warranty", icon: Receipt, color: "#fbbf24" },
  ];

  return (
    <ModalContainer
      title={`Edit Asset Details • ${form.make || ''} ${form.model || ''} (${form.assetNo || form.sr || 'Asset'})`}
      icon={Edit3}
      iconColor="#0284c7"
      onClose={onClose}
      maxWidth="860px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.35rem",
            padding: "0.6rem 1rem",
            backgroundColor: "var(--bg-surface-raised, #f8fafc)",
            borderBottom: "1px solid var(--border-default, #e2e8f0)",
            overflowX: "auto",
          }}
        >
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.45rem 0.75rem",
                  fontSize: "0.78rem",
                  fontWeight: isActive ? 700 : 500,
                  borderRadius: "6px",
                  border: isActive ? `1px solid ${tab.color}` : "1px solid transparent",
                  backgroundColor: isActive ? "rgba(2, 132, 199, 0.08)" : "transparent",
                  color: isActive ? "var(--text-primary, #0f172a)" : "var(--text-muted, #64748b)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.15s ease",
                }}
              >
                <Icon size={14} color={isActive ? tab.color : "currentColor"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div className="modal-body" style={{ overflowY: "auto", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          
          {/* TAB 1: HARDWARE & SYSTEM SPECIFICATIONS */}
          {activeTab === "hardware" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Asset Tag / Asset Number</label>
                  <input
                    type="text"
                    placeholder="e.g. AST-00123"
                    value={form.assetNo}
                    onChange={(e) => handleChange("assetNo", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace", fontWeight: 600 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Hardware Serial (S/N) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5CD2340XYZ"
                    value={form.sr}
                    onChange={(e) => handleChange("sr", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace", fontWeight: 700, color: "#fbbf24" }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">System Brand / Make *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dell / HP / APC / ok power"
                    value={form.make}
                    onChange={(e) => handleChange("make", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Model Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 16 amp pdu / Latitude 3420 / 600VA"
                    value={form.model}
                    onChange={(e) => handleChange("model", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Device Type</label>
                  <input
                    type="text"
                    placeholder="e.g. PDU / Power Distribution, UPS, Laptop"
                    value={form.deviceType}
                    onChange={(e) => handleChange("deviceType", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Working Condition</label>
                  <select
                    value={form.workingCondition}
                    onChange={(e) => handleChange("workingCondition", e.target.value)}
                    className="form-select"
                  >
                    <option value="Good">Good (Operational)</option>
                    <option value="Minor Wear">Minor Wear & Tear</option>
                    <option value="Needs Repair">Needs Repair / Service</option>
                    <option value="Damaged / Scrap">Damaged / Scrap</option>
                  </select>
                </div>
                {isComputing && (
                  <div className="form-group">
                    <label className="form-label">Data Backup Policy</label>
                    <input
                      type="text"
                      placeholder="e.g. Daily / Weekly / None"
                      value={form.dataBackup}
                      onChange={(e) => handleChange("dataBackup", e.target.value)}
                      className="form-control"
                    />
                  </div>
                )}
              </div>

              {/* 1. PDU SPECIFICATIONS */}
              {isPdu && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f87171", display: "block", marginBottom: "0.6rem" }}>
                    PDU & Power Distribution Parameters
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">PDU Type & Input Power Rating</label>
                      <input
                        type="text"
                        placeholder="e.g. Basic PDU (Standard Distribution) • 16A Single Phase (230V)"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Output Sockets & Mounting Form Factor</label>
                      <input
                        type="text"
                        placeholder="e.g. 6 socket • 1U Horizontal Rackmount (19&quot; Server Rack)"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">PDU Sockets / Details</label>
                      <input
                        type="text"
                        placeholder="e.g. 6x India 3-Pin / 8x IEC C13 Sockets"
                        value={form.pduOutlets}
                        onChange={(e) => handleChange("pduOutlets", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Accessories & Mounts</label>
                      <input
                        type="text"
                        placeholder="e.g. 19-inch Rack Brackets, Cage Nuts, Power Cord"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 2. STANDALONE BATTERY SPECIFICATIONS */}
              {isBattery && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f87171", display: "block", marginBottom: "0.6rem" }}>
                    Battery Capacity & Chemical Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Battery Capacity (Ah) & Voltage</label>
                      <input
                        type="text"
                        placeholder="e.g. 150 Ah Tall Tubular • 12V DC"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Battery Chemistry & Pack Setup</label>
                      <input
                        type="text"
                        placeholder="e.g. Tall Tubular Lead-Acid (Single Unit)"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Battery Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. Connecting Leads, Petroleum Jelly, Float Indicators"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. BATTERY BANK / RACK SPECIFICATIONS */}
              {isBatteryRack && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f87171", display: "block", marginBottom: "0.6rem" }}>
                    Battery Rack & DC Bus Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Enclosure Type & Holding Slots</label>
                      <input
                        type="text"
                        placeholder="e.g. Open Metal Rack (2-Tier) • Holds 16 Batteries"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">DC Bus Voltage & Circuit Breaker</label>
                      <input
                        type="text"
                        placeholder="e.g. 192V DC Bus • 100A DC MCCB Isolator"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Hardware & Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. Copper Busbars, DC Cable Leads, Castor Wheels"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4. UPS / INVERTER SPECIFICATIONS */}
              {isUps && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f87171", display: "block", marginBottom: "0.6rem" }}>
                    UPS & Inverter Power Parameters
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Capacity / Rating & Topology</label>
                      <input
                        type="text"
                        placeholder="e.g. 1000 VA / 600W • Line-Interactive"
                        value={form.processor || form.upsCapacity}
                        onChange={(e) => {
                          handleChange("processor", e.target.value);
                          handleChange("upsCapacity", e.target.value);
                        }}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Battery Setup & Runtime</label>
                      <input
                        type="text"
                        placeholder="e.g. Internal SMF • 15-20 Mins @ 70% load"
                        value={form.storage || form.backupRuntime}
                        onChange={(e) => {
                          handleChange("storage", e.target.value);
                          handleChange("backupRuntime", e.target.value);
                        }}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Output Sockets / Outlets</label>
                      <input
                        type="text"
                        placeholder="e.g. 4x India 3-Pin + 2x IEC C13"
                        value={form.pduOutlets}
                        onChange={(e) => handleChange("pduOutlets", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. Input Cable, Output Cords, Battery Link"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 5. VOLTAGE STABILIZER / SERVO SPECIFICATIONS */}
              {isStabilizer && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f87171", display: "block", marginBottom: "0.6rem" }}>
                    Voltage Stabilizer & Servo Parameters
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Rating (kVA) & Phase Configuration</label>
                      <input
                        type="text"
                        placeholder="e.g. 5 kVA • Single Phase (230V)"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Input Voltage Range & Cooling</label>
                      <input
                        type="text"
                        placeholder="e.g. 140V - 280V Wide Range • Air Cooled"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Accessories & Mounts</label>
                      <input
                        type="text"
                        placeholder="e.g. Terminal Blocks, Earthing Lead, Floor Stand"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 6. BIOMETRIC ATTENDANCE SPECIFICATIONS */}
              {isBiometric && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#06b6d4", display: "block", marginBottom: "0.6rem" }}>
                    Biometric Sensor & Access Control Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Authentication Modes & Connectivity</label>
                      <input
                        type="text"
                        placeholder="e.g. Fingerprint + Face Recognition • TCP/IP LAN + Wi-Fi"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">User Capacity & Door Lock Relay</label>
                      <input
                        type="text"
                        placeholder="e.g. 3,000 Fingerprints • EM Lock Relay Support"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Accessories & Mounts</label>
                      <input
                        type="text"
                        placeholder="e.g. 12V Power Adapter, Wall Bracket, RFID Sample Cards"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 7. CCTV & SURVEILLANCE SPECIFICATIONS */}
              {isCctv && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#06b6d4", display: "block", marginBottom: "0.6rem" }}>
                    CCTV & Surveillance Hardware Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Resolution / Channels / PoE Ports</label>
                      <input
                        type="text"
                        placeholder="e.g. 4 MP (2K) Dome / 16 Channels NVR"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Storage / Lens / Housing</label>
                      <input
                        type="text"
                        placeholder="e.g. 2 SATA Bays (Up to 16TB) / PoE Powered"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Mounts & Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. 12V Power Adapter, Mounting Bracket, Screws"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 8. NETWORK INFRASTRUCTURE SPECIFICATIONS */}
              {isNetwork && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#34d399", display: "block", marginBottom: "0.6rem" }}>
                    Network Infrastructure Parameters
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Port & Uplink Configuration</label>
                      <input
                        type="text"
                        placeholder="e.g. 24x 1GbE Ports + 4x 10G SFP+ Uplinks (370W PoE)"
                        value={form.portConfig || form.storage}
                        onChange={(e) => {
                          handleChange("storage", e.target.value);
                          handleChange("portConfig", e.target.value);
                        }}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Device Role / Architecture</label>
                      <input
                        type="text"
                        placeholder="e.g. Managed Layer 2 Access Switch"
                        value={form.networkRole || form.processor}
                        onChange={(e) => {
                          handleChange("processor", e.target.value);
                          handleChange("networkRole", e.target.value);
                        }}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Firmware / Network OS</label>
                      <input
                        type="text"
                        placeholder="e.g. Cisco IOS 15.2 / RouterOS v7"
                        value={form.osVersion}
                        onChange={(e) => handleChange("osVersion", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Rack Mount Kit & Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. 19-inch Rack Brackets, Power Cable, Console Cable"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 9. PRINTER & IMAGING SPECIFICATIONS */}
              {isPrinter && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#fbbf24", display: "block", marginBottom: "0.6rem" }}>
                    Printer & Imaging Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Print Technology & Speed</label>
                      <input
                        type="text"
                        placeholder="e.g. Monochrome Laser • 28 PPM"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Print Head / Imaging Unit</label>
                      <input
                        type="text"
                        placeholder="e.g. Thermal Head 203 dpi / PrecisionCore Head / CIS Scan Head"
                        value={form.printHead}
                        onChange={(e) => handleChange("printHead", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Toner / Cartridge / Ribbon</label>
                      <input
                        type="text"
                        placeholder="e.g. HP 88A / Canon 326 / Pantum TL-412HK / Ribbon Roll"
                        value={form.tonerCartridge}
                        onChange={(e) => {
                          handleChange("tonerCartridge", e.target.value);
                          handleChange("storage", e.target.value);
                        }}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Drum / Fuser / Rollers / Cutter</label>
                      <input
                        type="text"
                        placeholder="e.g. Imaging Drum, Fuser Assembly, Pickup Roller, Platen Roller"
                        value={form.drumFuserUnit}
                        onChange={(e) => handleChange("drumFuserUnit", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Connectivity & Interfaces</label>
                      <input
                        type="text"
                        placeholder="e.g. Network LAN + USB + Duplex Printing"
                        value={form.printerConnectivity}
                        onChange={(e) => handleChange("printerConnectivity", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Included Printer Parts & Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. Print Head, Toner Cartridge, Power Cord, USB Cable, Paper Tray, Ribbon Spindle"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.45rem' }}>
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
                          const currentParts = (form.accessories || '')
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
                                handleChange("accessories", nextParts.join(', '));
                              }}
                              style={{
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                padding: '0.18rem 0.5rem',
                                borderRadius: '999px',
                                cursor: 'pointer',
                                border: active ? '1px solid var(--primary)' : '1px solid var(--border-default)',
                                backgroundColor: active ? 'var(--primary-light)' : 'var(--bg-surface)',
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
                </div>
              )}

              {/* 10. MONITOR & DISPLAY SPECIFICATIONS */}
              {isDisplay && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#c084fc", display: "block", marginBottom: "0.6rem" }}>
                    Display & Monitor Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Screen Size & Panel Type</label>
                      <input
                        type="text"
                        placeholder="e.g. 24 Inch IPS FHD"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Resolution & Video Ports</label>
                      <input
                        type="text"
                        placeholder="e.g. 1920x1080 • HDMI, DisplayPort, VGA"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Display Serial No (S/N)</label>
                      <input
                        type="text"
                        placeholder="Display S/N"
                        value={form.monitorSerialNo}
                        onChange={(e) => handleChange("monitorSerialNo", e.target.value)}
                        className="form-control"
                        style={{ fontFamily: "monospace" }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Cables & Stand</label>
                      <input
                        type="text"
                        placeholder="e.g. HDMI Cable, Power Adapter, Monitor Stand"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 11. MOBILE & HANDHELD SPECIFICATIONS */}
              {isMobile && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f472b6", display: "block", marginBottom: "0.6rem" }}>
                    Mobile & Handheld Device Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Cellular & SIM Setup</label>
                      <input
                        type="text"
                        placeholder="e.g. 4G VoLTE Dual SIM • Physical Keypad"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Screen & Battery Capacity</label>
                      <input
                        type="text"
                        placeholder="e.g. 2.4&quot; QVGA • 1200 mAh Battery"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Operating System</label>
                      <input
                        type="text"
                        placeholder="e.g. Feature OS / KaiOS / Android 14"
                        value={form.osVersion}
                        onChange={(e) => handleChange("osVersion", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Accessories</label>
                      <input
                        type="text"
                        placeholder="e.g. Charger, USB Cable, Box"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 12. ADAPTERS, CHARGERS & OTHER HARDWARE */}
              {isAdapterOrPeripheral && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", display: "block", marginBottom: "0.6rem" }}>
                    Adapter, Charger & Hardware Specifications
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Hardware Specifications & Power/Signal Rating</label>
                      <input
                        type="text"
                        placeholder="e.g. 65W USB-C PD 3.0 / 19.5V 3.33A / 1080p 60Hz Active Converter"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Connectivity, Ports & Connector Type</label>
                      <input
                        type="text"
                        placeholder="e.g. USB Type-C, 4.5mm Blue Pin, 7.4mm Barrel, DC Jack 5.5x2.1mm"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Accessories & Cables</label>
                      <input
                        type="text"
                        placeholder="e.g. 3-Pin AC Power Cord, Cloverleaf Cable, Carrying Pouch"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 13. COMPUTING & SERVERS (DEFAULT/PC SPECIFICATIONS) */}
              {(!isPower && !isCctv && !isNetwork && !isPrinter && !isDisplay && !isMobile && !isAdapterOrPeripheral) && (
                <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#818cf8", display: "block", marginBottom: "0.6rem" }}>
                    Processor, Memory & Storage Details
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label className="form-label">Processor / CPU</label>
                      <input
                        type="text"
                        placeholder="e.g. Intel Core i5-12400"
                        value={form.processor}
                        onChange={(e) => handleChange("processor", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Generation</label>
                      <input
                        type="text"
                        placeholder="e.g. 12th Gen / Ryzen 5"
                        value={form.generation}
                        onChange={(e) => handleChange("generation", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">RAM / Memory</label>
                      <input
                        type="text"
                        placeholder="e.g. 16 GB DDR4"
                        value={form.ramSize}
                        onChange={(e) => handleChange("ramSize", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Storage / Drive</label>
                      <input
                        type="text"
                        placeholder="e.g. 512 GB NVMe SSD"
                        value={form.storage}
                        onChange={(e) => handleChange("storage", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginTop: "0.6rem" }}>
                    <div className="form-group">
                      <label className="form-label">Display / Monitor Model</label>
                      <input
                        type="text"
                        placeholder="e.g. Dell 24 Inch FHD"
                        value={form.monitorDetails}
                        onChange={(e) => handleChange("monitorDetails", e.target.value)}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Display Serial No (S/N)</label>
                      <input
                        type="text"
                        placeholder="Display S/N"
                        value={form.monitorSerialNo}
                        onChange={(e) => handleChange("monitorSerialNo", e.target.value)}
                        className="form-control"
                        style={{ fontFamily: "monospace" }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Accessories & Peripherals</label>
                      <input
                        type="text"
                        placeholder="e.g. Mouse, Laptop Bag, Power Adapter"
                        value={form.accessories}
                        onChange={(e) => handleChange("accessories", e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CUSTODIAN & ALLOCATION */}
          {activeTab === "custody" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Asset Lifecycle Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="form-select"
                    style={{ fontWeight: 700 }}
                  >
                    <option value="Available">Available (In Stock)</option>
                    <option value="Assigned">Assigned (In Use)</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                    <option value="Retired">Retired / Scrapped</option>
                    <option value="In Repair">In Repair</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Quick Select Employee Profile</label>
                  <select
                    onChange={(e) => handleSelectEmployee(e.target.value)}
                    className="form-select"
                  >
                    <option value="">-- Choose Existing Employee --</option>
                    {employees.map((emp) => (
                      <option key={emp._id || emp.employeeId} value={emp.employeeId || emp._id}>
                        {emp.name} ({emp.employeeId || 'No ID'}) - {emp.department}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Assigned User Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Nirmal Sharma / Unassigned"
                    value={form.userName}
                    onChange={(e) => handleChange("userName", e.target.value)}
                    className="form-control"
                    style={{ fontWeight: 600 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Employee Code</label>
                  <input
                    type="text"
                    placeholder="e.g. os1154"
                    value={form.empCode}
                    onChange={(e) => handleChange("empCode", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace" }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Official Email ID</label>
                  <input
                    type="email"
                    placeholder="e.g. nirmal@vitromed.com"
                    value={form.mailId}
                    onChange={(e) => handleChange("mailId", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Official Contact / Phone</label>
                  <input
                    type="text"
                    placeholder="e.g. 8000929236"
                    value={form.officialNumber}
                    onChange={(e) => handleChange("officialNumber", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                    className="form-select"
                  >
                    {depts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Plant / Facility Location</label>
                  <select
                    value={form.plant}
                    onChange={(e) => handleChange("plant", e.target.value)}
                    className="form-select"
                  >
                    {plants.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Custody Handover / Assigned Date</label>
                  <input
                    type="date"
                    value={form.assignedDate}
                    onChange={(e) => handleChange("assignedDate", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              {!isComputing && !isServer && (
                <div className="form-group" style={{ marginTop: "0.25rem" }}>
                  <label className="form-label">Associated PC / Laptop Workstation (Optional)</label>
                  <select
                    value={form.pairedWithAssetId || form.pairedWithAssetNo || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setForm((prev) => ({ ...prev, pairedWithAssetId: "", pairedWithAssetNo: "" }));
                        return;
                      }
                      const pc = (assets || []).find((a) => a._id === val || a.assetNo === val);
                      setForm((prev) => ({
                        ...prev,
                        pairedWithAssetId: pc?._id || "",
                        pairedWithAssetNo: pc?.assetNo || val,
                      }));
                    }}
                    className="form-select"
                  >
                    <option value="">-- Not Paired with Specific PC / Laptop --</option>
                    {(assets || [])
                      .filter(
                        (a) =>
                          a._id !== asset._id &&
                          (a.category === "computing" ||
                            ["laptop", "desktop", "all in one", "workstation", "mini", "eto machine"].some((t) =>
                              (a.deviceType || "").toLowerCase().includes(t)
                            ))
                      )
                      .sort((a, b) => {
                        const aMatch = form.userName && a.userName === form.userName ? 0 : 1;
                        const bMatch = form.userName && b.userName === form.userName ? 0 : 1;
                        if (aMatch !== bMatch) return aMatch - bMatch;
                        return String(a.assetNo || "").localeCompare(String(b.assetNo || ""));
                      })
                      .map((pc) => (
                        <option key={pc._id || pc.assetNo} value={pc._id || pc.assetNo}>
                          {pc.assetNo} • {pc.deviceType} ({pc.make} {pc.model}) — {pc.userName || "Unassigned"}{pc.hostName ? ` [${pc.hostName}]` : ""}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: NETWORK & SECURITY */}
          {activeTab === "network" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Host Name</label>
                  <input
                    type="text"
                    placeholder="e.g. CCTV / IT-DESK-01"
                    value={form.hostName}
                    onChange={(e) => handleChange("hostName", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace", fontWeight: 600 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Static / Assigned IP Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 192.168.8.123"
                    value={form.ipAddress}
                    onChange={(e) => handleChange("ipAddress", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace", fontWeight: 700, color: "#38bdf8" }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">MAC Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 00:1A:2B:3C:4D:5E"
                    value={form.macAddress}
                    onChange={(e) => handleChange("macAddress", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">PC Group / Domain</label>
                  <select
                    value={form.pcGroup}
                    onChange={(e) => handleChange("pcGroup", e.target.value)}
                    className="form-select"
                  >
                    <option value="Workgroup">Workgroup</option>
                    <option value="Domain">Domain</option>
                    <option value="Production">Production Plant</option>
                    <option value="CCTV">CCTV Network</option>
                    <option value="Quality">Quality Lab</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Antivirus Software</label>
                  <input
                    type="text"
                    placeholder="e.g. eScan / Windows Defender / Quick Heal"
                    value={form.antivirus}
                    onChange={(e) => handleChange("antivirus", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">eScan / Security Policy</label>
                  <input
                    type="text"
                    placeholder="e.g. Profile / Production Policy / Default"
                    value={form.escanPolicy}
                    onChange={(e) => handleChange("escanPolicy", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: OS, SOFTWARE & CREDENTIALS */}
          {activeTab === "software" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#f59e0b", display: "block", marginBottom: "0.6rem" }}>
                  Operating System & Productivity Licensing
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label className="form-label">Operating System</label>
                    <input
                      type="text"
                      placeholder="e.g. Windows 10 Professional 64-bit"
                      value={form.osVersion}
                      onChange={(e) => handleChange("osVersion", e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Windows License Type</label>
                    <select
                      value={form.windowsType}
                      onChange={(e) => handleChange("windowsType", e.target.value)}
                      className="form-select"
                    >
                      <option value="OPEN OS">OPEN OS</option>
                      <option value="OEM">OEM Factory Licensed</option>
                      <option value="Volume License">Volume License (VL)</option>
                      <option value="Retail">Retail</option>
                      <option value="DOS / None">DOS / None</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Windows Product Key</label>
                    <input
                      type="text"
                      placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                      value={form.windowsKey}
                      onChange={(e) => handleChange("windowsKey", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginTop: "0.6rem" }}>
                  <div className="form-group">
                    <label className="form-label">MS Office Suite</label>
                    <input
                      type="text"
                      placeholder="e.g. MS Office 2013 Std / Office 2021"
                      value={form.officeSoftware}
                      onChange={(e) => handleChange("officeSoftware", e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Office Product Key</label>
                    <input
                      type="text"
                      placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                      value={form.officeKey}
                      onChange={(e) => handleChange("officeKey", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mail Client</label>
                    <input
                      type="text"
                      placeholder="e.g. Online WPA / MS Outlook"
                      value={form.mailSoftware}
                      onChange={(e) => handleChange("mailSoftware", e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginTop: "0.6rem" }}>
                  <div className="form-group">
                    <label className="form-label">SAP User ID</label>
                    <input
                      type="text"
                      placeholder="SAP ID if applicable"
                      value={form.sapId}
                      onChange={(e) => handleChange("sapId", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Other Software / Applications</label>
                    <input
                      type="text"
                      placeholder="e.g. AutoCAD, CorelDraw, Tally"
                      value={form.otherSoftware}
                      onChange={(e) => handleChange("otherSoftware", e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>
              </div>

              {/* Local Machine Credentials */}
              <div style={{ padding: "0.85rem", backgroundColor: "var(--bg-surface-raised, #f8fafc)", borderRadius: "8px", border: "1px solid var(--border-subtle, #e2e8f0)" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#ef4444", display: "block", marginBottom: "0.6rem" }}>
                  Local Machine Credentials & Remote Access
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label className="form-label">Local Login Username</label>
                    <input
                      type="text"
                      placeholder="e.g. Vitromed / Administrator"
                      value={form.loginUserName}
                      onChange={(e) => handleChange("loginUserName", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Machine Login Password</label>
                    <input
                      type="text"
                      placeholder="Login password"
                      value={form.loginPassword}
                      onChange={(e) => handleChange("loginPassword", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">VNC / Remote Access Password</label>
                    <input
                      type="text"
                      placeholder="VNC password"
                      value={form.vncPassword}
                      onChange={(e) => handleChange("vncPassword", e.target.value)}
                      className="form-control"
                      style={{ fontFamily: "monospace" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROCUREMENT, BILLING & WARRANTY */}
          {activeTab === "procurement" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Invoice / Bill Copy Number</label>
                  <input
                    type="text"
                    placeholder="e.g. pi/2026-27/310"
                    value={form.billNo}
                    onChange={(e) => handleChange("billNo", e.target.value)}
                    className="form-control"
                    style={{ fontFamily: "monospace", fontWeight: 600 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Invoice / Purchase Date</label>
                  <input
                    type="date"
                    value={form.billDate}
                    onChange={(e) => handleChange("billDate", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Warranty Details</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 Years Comprehensive On-Site OEM"
                    value={form.warranty}
                    onChange={(e) => handleChange("warranty", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Vendor / Source Supplier</label>
                  <input
                    type="text"
                    placeholder="e.g. Prince Infosys"
                    value={form.vendor}
                    onChange={(e) => handleChange("vendor", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Purchase Order (PO) Number</label>
                  <input
                    type="text"
                    placeholder="e.g. PO-2026-0094"
                    value={form.poNumber}
                    onChange={(e) => handleChange("poNumber", e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 45000"
                    value={form.purchaseCost}
                    onChange={(e) => handleChange("purchaseCost", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              {/* Purchase Bill / Invoice Scan / PDF */}
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Original Purchase Invoice / Bill Copy (PDF / Image)</span>
                  {form.invoiceImage ? (
                    <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 700 }}>✓ Attached</span>
                  ) : (
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Optional attachment</span>
                  )}
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <input
                    type="file"
                    id="edit-asset-bill-upload"
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setForm((prev) => ({
                          ...prev,
                          invoiceImage: reader.result,
                          billCopyDate: prev.billDate || new Date().toISOString().split('T')[0],
                        }));
                      };
                      reader.readAsDataURL(f);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => document.getElementById('edit-asset-bill-upload')?.click()}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <Upload size={13} />
                    <span>{form.invoiceImage ? 'Change Attached Bill' : 'Upload Bill (Image / PDF)'}</span>
                  </button>
                  {form.invoiceImage && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, invoiceImage: '' }))}
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#ef4444', fontSize: '0.78rem' }}
                    >
                      Remove Attached Bill
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">General Asset Remarks & Audit Notes</label>
                <textarea
                  placeholder="Notes, allocation history, physical condition remarks..."
                  value={form.remarks}
                  onChange={(e) => handleChange("remarks", e.target.value)}
                  className="form-control"
                  rows={3}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-footer" style={{ borderTop: "1px solid var(--border-default, #e2e8f0)", padding: "0.85rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
            Editing: <strong>{form.make} {form.model}</strong> • S/N: <span style={{ fontFamily: "monospace" }}>{form.sr}</span>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading} style={{ minWidth: "120px" }}>
              {loading ? "Saving Changes..." : "Save Asset Info"}
            </button>
          </div>
        </div>
      </form>
    </ModalContainer>
  );
}

// 5. QUICK MAINTENANCE MODAL
export function QuickMaintenanceModal({ asset, onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [issueDescription, setIssueDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!issueDescription.trim()) return toast.error("Please enter issue details");
    setLoading(true);
    try {
      await api.reportAssetIssue(asset._id, {
        issueDescription,
        priority,
        reportedBy: user?.name || "IT Admin",
      });
      toast.success("Maintenance ticket logged successfully");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message, "Ticket Creation Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Log Maintenance Ticket" icon={Wrench} iconColor="#ef4444" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="form-group">
            <label className="form-label">Issue Description *</label>
            <textarea value={issueDescription} onChange={(e) => setIssueDescription(e.target.value)} required placeholder="Describe symptoms, boot failures, physical damage..." className="form-control" rows={3} />
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="form-select">
              <option value="Low">Low (Non-urgent)</option>
              <option value="Medium">Medium (Standard)</option>
              <option value="High">High (Immediate Action Required)</option>
            </select>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-danger btn-sm" disabled={loading}>{loading ? "Logging..." : "Create Ticket"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 6. MAINTENANCE RETURN MODAL
export function MaintenanceReturnModal({ asset, onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [resolution, setResolution] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOutsideRepair, setIsOutsideRepair] = useState(Boolean(asset?.serviceVendor));
  const [serviceVendor, setServiceVendor] = useState(asset?.serviceVendor || "");
  const [poNumber, setPoNumber] = useState(asset?.lastMaintenancePoNumber || "");
  const [poAttachment, setPoAttachment] = useState(asset?.lastMaintenancePoAttachment || null);
  const [repairCost, setRepairCost] = useState(asset?.lastMaintenanceCost || "");

  const handlePoFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("PO document must be smaller than 15MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPoAttachment({
        fileName: file.name,
        fileUrl: ev.target.result,
        fileType: "Purchase Order",
        fileSize: file.size,
        uploadedAt: new Date(),
      });
      toast.info("PO Document attached");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isOutsideRepair) {
      if (!serviceVendor.trim()) {
        return toast.error("Please enter the Outside Service Vendor name");
      }
      if (!poNumber.trim()) {
        return toast.error("PO Number is mandatory when repaired outside");
      }
      if (!poAttachment || !poAttachment.fileUrl) {
        return toast.error("Outside repair ke liye Purchase Order (PO) document attach karna zaroori hai");
      }
    }

    setLoading(true);
    try {
      await api.returnFromMaintenance(asset._id, {
        resolution: resolution || "Repaired and returned to inventory pool",
        lastMaintenanceResolution: resolution || "Repaired and returned to inventory pool",
        isOutsideRepair,
        serviceVendor: isOutsideRepair ? serviceVendor.trim() : "",
        poNumber: isOutsideRepair ? poNumber.trim() : "",
        poAttachment: isOutsideRepair ? poAttachment : null,
        lastMaintenanceCost: Number(repairCost) || 0,
        actorName: user?.name || "IT Admin",
      });
      toast.success("Asset restored from maintenance to active pool");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message, "Resolution Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Complete Maintenance & Restore" icon={CheckCircle2} iconColor="#10b981" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Outside Repair Toggle */}
          <div
            style={{
              padding: "0.65rem 0.85rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: isOutsideRepair ? "rgba(245, 158, 11, 0.08)" : "var(--bg-canvas)",
              border: isOutsideRepair ? "1px solid rgba(245, 158, 11, 0.3)" : "1px solid var(--border-default)",
              display: "flex",
              alignItems: "center",
              gap: "0.65rem",
              cursor: "pointer",
            }}
            onClick={() => setIsOutsideRepair(!isOutsideRepair)}
          >
            <input
              type="checkbox"
              id="actionModalOutsideRepair"
              checked={isOutsideRepair}
              onChange={(e) => setIsOutsideRepair(e.target.checked)}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: "pointer", width: "16px", height: "16px" }}
            />
            <label htmlFor="actionModalOutsideRepair" style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", cursor: "pointer", margin: 0 }}>
              Repaired by Outside Vendor (Requires PO Attachment)
            </label>
          </div>

          {/* Outside Repair PO Fields */}
          {isOutsideRepair && (
            <div
              style={{
                padding: "0.85rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "rgba(245, 158, 11, 0.06)",
                border: "1px dashed #f59e0b",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <div className="form-group">
                <label className="form-label" style={{ fontSize: "0.76rem" }}>
                  Outside Service Vendor <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  type="text"
                  value={serviceVendor}
                  onChange={(e) => setServiceVendor(e.target.value)}
                  placeholder="e.g. Dell Authorized Service, Apex"
                  className="form-control"
                  style={{ fontSize: "0.8rem" }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: "0.76rem" }}>
                  Purchase Order (PO) Number <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  placeholder="e.g. PO-VIT-2026-0042"
                  className="form-control"
                  style={{ fontSize: "0.8rem" }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: "0.76rem" }}>
                  Attach PO Document (PDF / Image) <span style={{ color: "#ef4444" }}>*</span>
                </label>
                {poAttachment ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.45rem 0.65rem",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: "var(--bg-canvas)",
                      border: "1px solid var(--border-default)",
                      fontSize: "0.75rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", minWidth: 0, flex: 1, marginRight: "0.5rem" }}>
                      <FileText size={15} color="#f59e0b" style={{ flexShrink: 0 }} />
                      <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {poAttachment.fileName}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => openAttachmentDocument(poAttachment)}
                        className="btn btn-ghost btn-xs btn-icon"
                        title="View PO Document"
                        style={{ color: "#0284c7" }}
                      >
                        <ExternalLink size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPoAttachment(null)}
                        className="btn btn-ghost btn-xs btn-icon"
                        title="Remove PO Attachment"
                        style={{ color: "#ef4444" }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                      padding: "0.55rem",
                      borderRadius: "var(--radius-sm)",
                      border: "1px dashed #f59e0b",
                      cursor: "pointer",
                      color: "#f59e0b",
                      fontSize: "0.76rem",
                      fontWeight: 600,
                    }}
                  >
                    <Upload size={14} />
                    <span>Upload Purchase Order (PO) Copy *</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handlePoFileUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Repair Cost (₹)</label>
            <input
              type="number"
              min="0"
              value={repairCost}
              onChange={(e) => setRepairCost(e.target.value)}
              placeholder="0"
              className="form-control"
              style={{ fontSize: "0.8rem" }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Repair Resolution Notes</label>
            <textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Parts replaced, OS reinstalled, diagnostic test pass..." className="form-control" rows={3} />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? "Restoring..." : "Restore to Stock"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 7. RETIRE ASSET MODAL
export function RetireAssetModal({ asset, onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [reason, setReason] = useState("End of Lifecycle / Obsolete");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.retireAsset(asset._id, { reason, actorName: user?.name || "IT Admin" });
      toast.success("Asset retired from active inventory");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message, "Retire Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Retire Asset from Fleet" icon={Trash2} iconColor="#ef4444" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0 }}>
            Are you sure you want to retire <strong>{asset.make} {asset.model}</strong> (#{asset.assetNo || asset.sr})?
          </p>

          <div className="form-group">
            <label className="form-label">Retirement Reason</label>
            <select value={reason} onChange={(e) => setReason(e.target.value)} className="form-select">
              <option value="End of Lifecycle / Obsolete">End of Lifecycle / Obsolete</option>
              <option value="Damaged Beyond Repair">Damaged Beyond Repair</option>
              <option value="Scrapped / Recycled">Scrapped / Recycled</option>
              <option value="Sold / Transferred Off-Premises">Sold / Transferred Off-Premises</option>
            </select>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-danger btn-sm" disabled={loading}>{loading ? "Retiring..." : "Retire Hardware"}</button>
        </div>
      </form>
    </ModalContainer>
  );
}

// 8. REPLACE ASSET MODAL (Faulty/Damaged Peripheral, UPS, Screen, or Hardware Replacement)
export function ReplaceAssetModal({ asset, assets = [], onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [replaceMode, setReplaceMode] = useState("stock"); // stock | new
  const [replacementAssetId, setReplacementAssetId] = useState("");
  const [oldDisposition, setOldDisposition] = useState("Retired");
  const [reason, setReason] = useState("Hardware Fault / Not Working");
  const [remarks, setRemarks] = useState("");
  const [quickNew, setQuickNew] = useState({
    make: asset.make || "Generic",
    model: asset.model || asset.deviceType || "",
    sr: "",
    connectivity: asset.specifications?.connectivity || asset.osVersion || "USB",
  });
  const [loading, setLoading] = useState(false);

  const targetDeviceType = (asset.deviceType || "").trim().toLowerCase();
  const matchingStock = (assets || []).filter(
    (a) =>
      (a.status === "Available" || a.status === "In Stock") &&
      a._id !== asset._id &&
      (a.deviceType || "").trim().toLowerCase() === targetDeviceType
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (replaceMode === "stock" && !replacementAssetId) {
      return toast.error("Please select an available replacement asset from stock (or switch to Quick Add New).");
    }
    if (replaceMode === "new" && !quickNew.model.trim()) {
      return toast.error("Replacement model/name is required.");
    }

    setLoading(true);
    try {
      const payload = {
        oldDisposition,
        reason,
        remarks,
        actorName: user?.name || "IT Admin",
        ...(replaceMode === "stock"
          ? { replacementAssetId }
          : {
              quickNewReplacement: {
                deviceType: asset.deviceType,
                category: asset.category,
                make: quickNew.make.trim() || "Generic",
                model: quickNew.model.trim(),
                sr: quickNew.sr.trim(),
                connectivity: quickNew.connectivity.trim(),
              },
            }),
      };
      const res = await api.replaceAsset(asset._id, payload);
      toast.success(res.message || "Asset replaced successfully!", "Replacement Complete");
      if (onSuccess) {
        const updated = [res.data?.oldAsset, res.data?.newAsset].filter(Boolean);
        onSuccess(updated.length > 0 ? updated : undefined);
      }
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to replace asset", "Replacement Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalContainer title="Replace Hardware Asset" icon={RefreshCw} iconColor="#38bdf8" onClose={onClose} maxWidth="580px">
      <form onSubmit={handleSubmit}>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", backgroundColor: "var(--bg-surface-raised)", borderRadius: "6px", fontSize: "0.82rem", border: "1px solid var(--border-default)" }}>
            <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>
              Current Asset: {asset.make} {asset.model} ({asset.deviceType})
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Tag: <span style={{ fontFamily: "monospace", color: "var(--primary)" }}>{asset.assetNo}</span> • Custodian: <strong>{asset.userName}</strong> ({asset.department})
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div className="form-group">
              <label className="form-label">Old Asset Disposition</label>
              <select value={oldDisposition} onChange={(e) => setOldDisposition(e.target.value)} className="form-select">
                <option value="Retired">Retired / Scrapped</option>
                <option value="Damaged">Damaged / Defective</option>
                <option value="Under Maintenance">Send to Maintenance</option>
                <option value="Available">Return to Stock (Available)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Replacement Reason</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Hardware Fault, Damaged"
                className="form-control"
              />
            </div>
          </div>

          <div style={{ display: "flex", backgroundColor: "var(--bg-surface-raised)", padding: "3px", borderRadius: "6px" }}>
            <button
              type="button"
              onClick={() => setReplaceMode("stock")}
              className={`btn btn-sm ${replaceMode === "stock" ? "btn-primary" : "btn-ghost"}`}
              style={{ flex: 1 }}
            >
              From Available Stock ({matchingStock.length})
            </button>
            <button
              type="button"
              onClick={() => setReplaceMode("new")}
              className={`btn btn-sm ${replaceMode === "new" ? "btn-primary" : "btn-ghost"}`}
              style={{ flex: 1 }}
            >
              + Quick Add New Unit
            </button>
          </div>

          {replaceMode === "stock" ? (
            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                <label className="form-label" style={{ margin: 0 }}>
                  Select Replacement {asset.deviceType || "Asset"} *
                </label>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  Same type only: {asset.deviceType || "Asset"}
                </span>
              </div>
              <select
                value={replacementAssetId}
                onChange={(e) => setReplacementAssetId(e.target.value)}
                className="form-select"
              >
                <option value="">
                  {matchingStock.length === 0
                    ? `-- No Available ${asset.deviceType || "Asset"} in Stock (Use Quick Add New Unit) --`
                    : `-- Choose ${asset.deviceType || "Asset"} (${matchingStock.length} available) --`}
                </option>
                {matchingStock.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.assetNo || a.sr} • {a.deviceType}: {a.make} {a.model} ({a.plant})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", padding: "0.75rem", backgroundColor: "var(--bg-surface-raised)", borderRadius: "6px" }}>
              <div className="form-group">
                <label className="form-label">New Make / Brand</label>
                <input
                  type="text"
                  value={quickNew.make}
                  onChange={(e) => setQuickNew({ ...quickNew, make: e.target.value })}
                  placeholder="e.g. Logitech, Dell, APC"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Model / Description *</label>
                <input
                  type="text"
                  value={quickNew.model}
                  onChange={(e) => setQuickNew({ ...quickNew, model: e.target.value })}
                  placeholder="e.g. USB Mouse, 24 inch Monitor"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Serial No (Optional)</label>
                <input
                  type="text"
                  value={quickNew.sr}
                  onChange={(e) => setQuickNew({ ...quickNew, sr: e.target.value })}
                  placeholder="Auto-generated if blank"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Interface / Specs</label>
                <input
                  type="text"
                  value={quickNew.connectivity}
                  onChange={(e) => setQuickNew({ ...quickNew, connectivity: e.target.value })}
                  placeholder="e.g. USB, Wireless, 600VA"
                  className="form-control"
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Replacement Notes</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional notes about the replacement..."
              className="form-control"
              rows={2}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            {loading ? "Replacing..." : "Confirm Replacement"}
          </button>
        </div>
      </form>
    </ModalContainer>
  );
}
