/**
 * Intelligently determines whether a hardware asset logically requires or supports
 * an IP address, Hostname, and LAN network configuration.
 *
 * Devices that DO NOT take an IP address:
 * - Mobile Phones / Smartphones
 * - USB / Thermal / Label / Barcode Printers
 * - Document / Barcode Scanners
 * - Monitors / LCD Displays
 * - Keyboards, Mice, Webcams, Headsets
 * - UPS / Inverters, PDUs
 *
 * Devices that DO take an IP address:
 * - Desktop PC, Laptop, All-in-One PC, Workstation
 * - Rack Server, Storage Server / NAS
 * - Managed Switches, Routers, Hardware Firewalls, Wireless APs
 * - Network / LAN Printers (only if explicitly networked LAN/Ethernet, not USB)
 * - IP CCTV Cameras, NVRs
 * - Biometric Attendance Devices (TCP/IP LAN)
 */
export function isNetworkDevice(deviceType, details = {}) {
  if (!deviceType && !details.category) return false;
  const dt = String(deviceType || '').trim().toLowerCase();
  const cat = String(details.category || '').trim().toLowerCase();

  // 1. Explicit non-network categories
  if (cat === 'displays' || cat === 'mobile' || cat === 'power') {
    if (!dt.includes('biometric')) {
      return false;
    }
  }

  // 2. Explicit non-network devices and peripherals
  if (
    dt.includes('phone') ||
    dt.includes('smartphone') ||
    dt.includes('mobile') ||
    dt.includes('scanner') ||
    dt.includes('barcode') ||
    dt.includes('label') ||
    dt.includes('thermal') ||
    dt.includes('monitor') ||
    dt.includes('display') ||
    dt.includes('lcd') ||
    dt.includes('ups') ||
    dt.includes('inverter') ||
    dt.includes('pdu') ||
    dt.includes('keyboard') ||
    dt.includes('mouse') ||
    dt.includes('headset') ||
    dt.includes('headphone') ||
    dt.includes('webcam') ||
    dt.includes('earphone') ||
    dt.includes('speaker') ||
    dt.includes('projector') ||
    dt.includes('drive') ||
    dt.includes('dock') ||
    dt.includes('dongle') ||
    dt.includes('cable') ||
    dt.includes('adapter')
  ) {
    return false;
  }

  // 3. Printers: Only network-enabled printers (never USB or label printers)
  if (cat === 'printers' || dt.includes('printer') || dt.includes('copier')) {
    if (dt.includes('usb') || dt.includes('label') || dt.includes('barcode') || dt.includes('thermal')) {
      return false;
    }
    const conn = String(details.connectivity || details.connectivityPorts || '').toLowerCase();
    if (
      conn.includes('usb only') ||
      (conn.includes('usb') && !conn.includes('lan') && !conn.includes('ethernet') && !conn.includes('network') && !conn.includes('wi-fi') && !conn.includes('wifi'))
    ) {
      return false;
    }
    return (
      dt.includes('network') ||
      dt.includes('copier') ||
      dt.includes('lan') ||
      conn.includes('lan') ||
      conn.includes('ethernet') ||
      conn.includes('network')
    );
  }

  // 4. Computing, Servers & Network Infrastructure
  if (
    cat === 'computing' ||
    cat === 'servers' ||
    cat === 'network' ||
    dt.includes('desktop') ||
    dt.includes('laptop') ||
    dt.includes('all-in-one') ||
    dt.includes('all in one') ||
    dt.includes('workstation') ||
    dt.includes('server') ||
    dt.includes('nas') ||
    dt.includes('switch') ||
    dt.includes('router') ||
    dt.includes('gateway') ||
    dt.includes('firewall') ||
    dt.includes('access point') ||
    dt.includes('nvr') ||
    dt.includes('ip camera') ||
    dt.includes('biometric')
  ) {
    return true;
  }

  return false;
}

/**
 * Determines whether an asset is a computing device (e.g. PC, Laptop, Workstation, Server)
 * that logically runs an OS, has CPU/RAM/Storage, software licenses, and machine login credentials.
 */
export function isComputingDevice(deviceType, details = {}) {
  if (!deviceType && !details.category) return false;
  const dt = String(deviceType || '').trim().toLowerCase();
  const cat = String(details.category || '').trim().toLowerCase();

  // Explicit non-computing categories
  if (
    cat === 'power' ||
    cat === 'power & infrastructure' ||
    cat === 'displays' ||
    cat === 'monitors & displays' ||
    cat === 'printers' ||
    cat === 'printers & imaging' ||
    cat === 'cables & connectivity' ||
    cat === 'cctv & surveillance' ||
    cat === 'peripherals' ||
    cat === 'accessories' ||
    cat === 'other hardware'
  ) {
    return false;
  }

  // Explicit non-computing device types
  if (
    dt.includes('ups') ||
    dt.includes('inverter') ||
    dt.includes('pdu') ||
    dt.includes('battery') ||
    dt.includes('power') ||
    dt.includes('monitor') ||
    dt.includes('display') ||
    dt.includes('tv') ||
    dt.includes('screen') ||
    dt.includes('projector') ||
    dt.includes('printer') ||
    dt.includes('scanner') ||
    dt.includes('copier') ||
    dt.includes('switch') ||
    dt.includes('router') ||
    dt.includes('firewall') ||
    dt.includes('access point') ||
    dt.includes('camera') ||
    dt.includes('cctv') ||
    dt.includes('dvr') ||
    dt.includes('nvr') ||
    dt.includes('cable') ||
    dt.includes('adapter') ||
    dt.includes('charger') ||
    dt.includes('bag') ||
    dt.includes('backpack') ||
    dt.includes('mouse') ||
    dt.includes('keyboard') ||
    dt.includes('headset') ||
    dt.includes('headphone') ||
    dt.includes('webcam') ||
    dt.includes('earphone') ||
    dt.includes('speaker') ||
    dt.includes('biometric') ||
    dt.includes('dock') ||
    dt.includes('dongle') ||
    dt.includes('phone') ||
    dt.includes('smartphone') ||
    dt.includes('tablet')
  ) {
    return false;
  }

  // Explicit computing category or device types
  if (
    cat === 'computing' ||
    cat === 'computers & laptops' ||
    cat === 'enterprise servers' ||
    cat === 'servers' ||
    dt.includes('laptop') ||
    dt.includes('desktop') ||
    dt.includes('workstation') ||
    dt.includes('mini pc') ||
    dt.includes('thin client') ||
    dt.includes('all-in-one') ||
    dt.includes('all in one') ||
    dt.includes('server') ||
    dt.includes('pc') ||
    dt.includes('computer')
  ) {
    return true;
  }

  return false;
}

/**
 * Checks if the asset logically has or requires OS & software licensing records.
 */
export function hasSoftwareLicensing(deviceType, details = {}) {
  if (isComputingDevice(deviceType, details)) return true;
  const dt = String(deviceType || '').toLowerCase();
  const cat = String(details.category || '').toLowerCase();
  if (cat === 'printers' || cat === 'printers & imaging' || dt.includes('printer') || dt.includes('scanner') || dt.includes('copier')) {
    return false;
  }
  if (details.osVersion && details.osVersion !== 'N/A' && details.osVersion !== 'None / DOS') return true;
  if (details.windowsKey && details.windowsKey !== 'N/A') return true;
  if (details.officeSoftware && details.officeSoftware !== 'N/A') return true;
  if (details.officeKey && details.officeKey !== 'N/A') return true;
  return false;
}

/**
 * Checks if the asset logically has or requires local login credentials / access passwords.
 */
export function hasMachineCredentials(deviceType, details = {}) {
  if (isComputingDevice(deviceType, details)) return true;
  if (details.loginUserName && details.loginUserName !== 'N/A') return true;
  if (details.loginPassword && details.loginPassword !== 'N/A') return true;
  if (details.vncPassword && details.vncPassword !== 'N/A') return true;
  return false;
}
