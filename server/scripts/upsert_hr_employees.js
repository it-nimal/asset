import { Employee } from '../models/Employee.js';
import { Asset } from '../models/Asset.js';
import { Department } from '../models/Department.js';
import { prisma } from '../config/db.js';
import { normalizeDepartmentName } from '../utils/textHelpers.js';

const HR_ROWS_TSV = `
1	DM1205	BHAWANI SINGH RAJPUT	01/05/2026	DIVYA MANPOWER SERVICES	HOUSE KEEPING	SUPERVISOR
2	EO1003	SHAILY BAID	01/04/2016	VITROMED HEALTHCARE	MISC	PRODUCTION OFFICER
3	EO1004	SHIREEN BAID	01/04/2016	VITROMED HEALTHCARE	MARKETING	MANAGER
4	EO1005	NEHA BAID	01/06/2021	VITROMED HEALTHCARE	OPERATIONS	PRESIDENT
5	FW5082	MEENA PANDEY	01/02/2013	VITROMED HEALTHCARE	HAND MOULDING FLESHING	SR.  SUPERVISOR
6	FW5313	SANGEETA JAIN	01/04/2014	VITROMED HEALTHCARE	CR 1	JR. OFFICER
7	FW5716	SHREYA KATIYAR	24/03/2023	VITROMED HEALTHCARE	CT-1 ASSEMBLY	TR. SUPERVISOR
8	FW5718	MANISHA SONI	01/04/2024	VITROMED HEALTHCARE	I.V.	TR. SUPERVISOR
9	MISC0045	SAZAL JAIN	01/09/2026	VITROMED HEALTHCARE	AVACARA	MISC
10	MISC0046	TRILOK CHANDRA PANDEY	16/03/2026	VITROMED HEALTHCARE	MAINTENANCE	RETAINERSHIP
11	MW1031	VISHVAAS MALHOTRA	20/09/2012	VITROMED HEALTHCARE	QC	SR.  SUPERVISOR
12	MW1042	PREM CHAND	18/01/2013	VITROMED HEALTHCARE	CT-2	SUPERVISOR
13	MW1345	ASHISH KUMAR BAIRWA	03/10/2015	VITROMED HEALTHCARE	CT-2	TR. SUPERVISOR
14	MW1469	PRAVEEN KUMAR BAIRWA	05/05/2016	VITROMED HEALTHCARE	CT-2	SUPERVISOR
15	MW1546	GAJENDRA SINGH NARUKA	23/02/2017	VITROMED HEALTHCARE	QC	SR.  SUPERVISOR
16	MW1734	KEDAR PRASAD SHARMA	06/12/2017	VITROMED HEALTHCARE	UROMETER	TR. SUPERVISOR
17	MW1765	SHIV KUMAR SHARMA	01/01/2018	VITROMED HEALTHCARE	Blow Molding	SUPERVISOR
18	MW2013	RAKESH KUMAR MEENA	28/01/2019	VITROMED HEALTHCARE	INJECTION MOULDING	SUPERVISOR
19	MW5161	KHAILESH KUMAWAT	25/04/2014	VITROMED HEALTHCARE	ACCOUNTS	ASSISTANT MANAGER
20	MW5250	VISHNU JAGA	16/12/2014	VITROMED HEALTHCARE	ETO	SR.  SUPERVISOR
21	MW5376	HANUMAN CARPANTER	08/05/2015	VITROMED HEALTHCARE	BLISTER	SUPERVISOR
22	MW5389	LAXMIKANT GAUTTAM	18/05/2015	VITROMED HEALTHCARE	CT-2	SUPERVISOR
23	OS0004	VENU GOPALA PILLAI	01/11/2013	JAI POLY PAN PVT. LTD.	FRONT OFFICE STAFF	OFFICER
24	OS0005	RAJESH R.	01/06/2009	JAI POLY PAN PVT. LTD.	RAILWAY	Sr. Manager
25	OS0009	RADHESHYAM NARWARIA	01/10/2025	JAI POLY PAN PVT. LTD.	DAMPER	GM
26	OS10002	DEEPAK SHARMA	25/11/2008	VITROMED HEALTHCARE	FRONT OFFICE STAFF	EXECUTIVE ASSISTANT
27	OS1003	RAJNATH SINGH	01/01/2000	VITROMED HEALTHCARE	HR ADMIN	GM
28	OS1008	MUKESH KUMAR JAIN	12/10/2007	VITROMED HEALTHCARE	ACCOUNTS	EXECUTIVE
29	OS1009	BABU KUTTY GEORGE	23/05/2008	VITROMED HEALTHCARE	FRONT OFFICE STAFF	EXECUTIVE ASSISTANT
30	OS1011	MUKESH KUMAR SONI	01/01/2011	VITROMED HEALTHCARE	ACCOUNTS	SR. OFFICER
31	OS1013	KAILASH SINGH RAWAT	01/05/2011	VITROMED HEALTHCARE	STORE	Sr. Manager
32	OS1014	SITA RAM YADAV	01/07/2011	VITROMED HEALTHCARE	CLEAN ROOM	AGM
33	OS1016	BALWANT SINGH	01/11/2011	VITROMED HEALTHCARE	ACCOUNTS	Sr. Manager
34	OS1017	PUNEET KUMAR	23/01/2012	VITROMED HEALTHCARE	PRODUCTION  PPC	SR. OFFICER
35	OS1022	MAHENDRA KUMAR	21/06/2012	VITROMED HEALTHCARE	PRODUCTION  PPC	SR. OFFICER
36	OS1024	MANOJ KUMAR SHARMA	16/05/2012	VITROMED HEALTHCARE	STORE	DEPUTY MANAGER
37	OS1029	DALIP SINGH	05/11/2012	VITROMED HEALTHCARE	ACCOUNTS	SR. OFFICER
38	OS1032	SANDEEP DUGAR	15/01/2013	VITROMED HEALTHCARE	ACCOUNTS	OFFICER
39	OS1038	VIMAL KUMAR VERMA	17/06/2013	VITROMED HEALTHCARE	MISC	SENIOR SALES OFFICER
40	OS1043	LALIT PRAJAPATI	25/11/2006	VITROMED HEALTHCARE	PURCHASE DEPARTMENT	SR. OFFICER
41	OS1050	YOGENDRA SINGH NEGI	01/10/2014	VITROMED HEALTHCARE	STORE	ASSISTANT MANAGER
42	OS1051	NEERAJ KUMAWAT	27/10/2014	VITROMED HEALTHCARE	I.T.	DEPUTY MANAGER
43	OS1063	REVTI RAMAN NAROOKA	21/04/2016	VITROMED HEALTHCARE	ACCOUNTS	DEPUTY MANAGER
44	OS1102	RAJAT SHARMA	11/12/2021	VITROMED HEALTHCARE	PURCHASE DEPARTMENT	EXECUTIVE
45	OS1108	NIDHI SAXENA	03/05/2022	VITROMED HEALTHCARE	ACCOUNTS	SR. EXECUTIVE
46	OS1110	NATHU LAL SHARMA	01/08/2022	VITROMED HEALTHCARE	I.T.	Sr. Manager
47	OS1112	MOHIT KUMAWAT	01/11/2022	VITROMED HEALTHCARE	DISPATCH	SR. EXECUTIVE
48	OS1114	PRAKHAR SHARMA	12/11/2022	VITROMED HEALTHCARE	ACCOUNTS	DEPUTY MANAGER
49	OS1115	AMIT SHARMA	01/11/2022	VITROMED HEALTHCARE	I.T.	SR. EXECUTIVE
50	OS1122	SITARAM YADAV	28/08/2023	VITROMED HEALTHCARE	HR ADMIN	SECURITY OFFICER
51	OS1131	HARPAL SINGH	20/04/2024	VITROMED HEALTHCARE	FRONT OFFICE STAFF	EXECUTIVE ASSISTANT
52	OS1137	SONU KUMAR JAIN	30/12/2024	VITROMED HEALTHCARE	DISPATCH	EXECUTIVE
53	OS1140	BHANU PARTAP	11/08/2025	VITROMED HEALTHCARE	HR ADMIN	SAFETY OFFICER
54	OS1142	VIKKI	18/12/2025	VITROMED HEALTHCARE	HR ADMIN	SR. EXECUTIVE
55	OS1143	MANISH KUMAR PAREEK	25/12/2025	VITROMED HEALTHCARE	PURCHASE DEPARTMENT	Sr. Manager
56	OS1144	DEVENDRA KUMAR	22/01/2026	VITROMED HEALTHCARE	ACCOUNTS	ASSISTANT MANAGER
57	OS1145	SHRIKANT UPADHYAY	02/02/2026	VITROMED HEALTHCARE	PURCHASE DEPARTMENT	EXECUTIVE
58	OS1147	ALOK KHANDELWAL	27/03/2026	VITROMED HEALTHCARE	ACCOUNTS	SR. EXECUTIVE
59	OS1149	AJIT SINGH	02/07/2026	VITROMED HEALTHCARE	PURCHASE DEPARTMENT	MANAGER
60	OS1150	RANVEER SINGH	02/07/2026	VITROMED HEALTHCARE	HR ADMIN	SECURITY OFFICER
61	OS1153	ASHOK KUMAR	01/08/2026	VITROMED HEALTHCARE	HR ADMIN	SECURITY OFFICER
62	OS1154	NIRMAL KUMAR	03/08/2026	VITROMED HEALTHCARE	I.T.	ENGINEER
63	OS1155	AKSHAT SHARMA	04/08/2026	VITROMED HEALTHCARE	HR ADMIN	EXECUTIVE
64	OS1157	JITENDER KUMAR YADAV	11/08/2026	VITROMED HEALTHCARE	HR ADMIN	MANAGER
65	OS1159	VIKASH SINGH SENGAR	21/09/2026	VITROMED HEALTHCARE	I.T.	EXECUTIVE
66	OS1160	RAGHUVEER SINGH	01/10/2026	VITROMED HEALTHCARE	HR ADMIN	SECURITY OFFICER
67	PC0001	BHAWANI SINGH	01/08/2021	VITROMED HEALTHCARE	MISC	SEMISKILLED WORKER
68	PML0003	ROOPA RAM	21/07/2008	POLYMED LTD.	QC	SUPERVISOR
69	PML0012	MUKESH KULDEEP	28/11/2007	POLYMED LTD.	QC	ASSISTANT OFFICER
70	TS0004	PRADHUMAN SINGH TANWAR	11/08/2008	JAI POLY PAN PVT. LTD.	RAILWAY	SR.  SUPERVISOR
71	TS0041	RANJEET KUMAR	12/12/2022	JAI POLY PAN PVT. LTD.	RAILWAY	ENGINEER
72	TS0043	SANDEEP SINGH	07/04/2025	JAI POLY PAN PVT. LTD.	DAMPER	EXECUTIVE
73	TS0044	BAJRANG LAL	21/04/2025	JAI POLY PAN PVT. LTD.	DAMPER	EXECUTIVE
74	TS1003	DINESH SINGH GURJAR	16/11/2006	VITROMED HEALTHCARE	I.V.	OFFICER
75	TS1010	ASHOK KULDEEP	01/06/2009	VITROMED HEALTHCARE	PRINTING	OFFICER
76	TS1012	DHIRAJ KUMAR DEVNATH	11/01/2010	VITROMED HEALTHCARE	EXTRUDER MOULDING	SUPERVISOR
77	TS1013	PREM PRAKASH SAHU	17/04/2006	VITROMED HEALTHCARE	CT-2	Deputy Officer
78	TS1014	CHANDAN SINGH RAWAT	04/09/2006	VITROMED HEALTHCARE	DISPATCH	ASSISTANT MANAGER
79	TS1015	SITARAM YADAV	18/09/2006	VITROMED HEALTHCARE	CLEAN ROOM	SR. OFFICER
80	TS1019	SARITA	09/08/2008	VITROMED HEALTHCARE	QC	SR. OFFICER
81	TS1026	MANNU SINGH	07/06/2010	VITROMED HEALTHCARE	EXTRUDER MOULDING	SR. ENGINEER
82	TS1030	MADHUVAN KUMAR SHARMA	01/07/2010	VITROMED HEALTHCARE	CT-1 ASSEMBLY	SR. OFFICER
83	TS1031	PRASANTA DAS	01/03/2013	VITROMED HEALTHCARE	CT-2	JR. OFFICER
84	TS1034	AMIT KUMAR SHARMA	08/07/2010	VITROMED HEALTHCARE	QC	MANAGER
85	TS1038	PINTU KUMAR SHARMA	15/12/2010	VITROMED HEALTHCARE	I.V.	OFFICER
86	TS1039	HARISH MEHRA	20/12/2010	VITROMED HEALTHCARE	QC	SR. OFFICER
87	TS1085	HEMANT KUMAR DULARA	14/02/2013	VITROMED HEALTHCARE	CT-2	SUPERVISOR
88	TS1101	SWAPAN SHIL	27/08/2013	VITROMED HEALTHCARE	CR 1	JR. OFFICER
89	TS1104	TARA CHAND SAINI	20/04/1996	VITROMED HEALTHCARE	EXTRUDER MOULDING	JR. OFFICER
90	TS1107	GOKUL SAINI	01/01/2012	VITROMED HEALTHCARE	QC	ASSISTANT MANAGER
91	TS1180	MAHENDRA SINGH	01/04/2014	VITROMED HEALTHCARE	TOOL ROOM	ASSISTANT MANAGER
92	TS1190	BHOJRAJ KUMAWAT	01/04/2014	VITROMED HEALTHCARE	CT-1 ASSEMBLY	SR. OFFICER
93	TS1234	ASHOK KUMAR	01/04/2016	VITROMED HEALTHCARE	COMPONENT STORE	DEPUTY MANAGER
94	TS1266	GIRADHARI LAL VERMA	09/05/2018	VITROMED HEALTHCARE	CLEAN ROOM	SR.  SUPERVISOR
95	TS1277	VIVEK KUMAR	08/10/2018	VITROMED HEALTHCARE	CT-1 ASSEMBLY	SR.  SUPERVISOR
96	TS1299	LEELA NEGI	01/02/2020	VITROMED HEALTHCARE	QC	SR.  SUPERVISOR
97	TS1300	RAKESH POONIA	19/02/2020	VITROMED HEALTHCARE	PRODUCTION  PPC	ASSISTANT MANAGER
98	TS1329	ANIL JAIN	01/08/2022	VITROMED HEALTHCARE	TOOL ROOM	AGM
99	TS1330	MUKESH KUMAR MEENA	01/09/2022	VITROMED HEALTHCARE	INJECTION MOULDING	SUPERVISOR
100	TS1331	AARTI	17/11/2022	VITROMED HEALTHCARE	TOOL ROOM	TRAINEE ENGINEER
101	TS1333	CHANDRA PRAKASH	06/02/2023	VITROMED HEALTHCARE	QC	SR. ENGINEER
102	TS1335	SANJAY KUMAR MALI	08/02/2023	VITROMED HEALTHCARE	I.T.	SR. ENGINEER
103	TS1362	RAMAKANT SWAMI	30/09/2025	VITROMED HEALTHCARE	QC	ENGINEER
104	TS1363	CHINMAY	22/01/2026	VITROMED HEALTHCARE	REGULATORY AFFAIRS	EXECUTIVE
105	TS1364	NAVEEN MENARIYA	20/02/2026	VITROMED HEALTHCARE	QC	ENGINEER
106	TS1366	SWATI JOSHI	26/05/2026	VITROMED HEALTHCARE	QC	MICRO BIOLOGIST
107	TS1367	JAI PRAKASH SAINI	20/07/2026	VITROMED HEALTHCARE	QC	TRAINEE ENGINEER
`;

const ACRONYMS = new Set(['GM', 'AGM', 'IT', 'HR', 'QC', 'ETO', 'PPC', 'CR', 'IV', 'I.V.', 'I.T.', 'CT-1', 'CT-2', 'SR.', 'JR.', 'TR.', 'JPPL']);

function toCleanTitleCase(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      if (/^[A-Z]\.?$/.test(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function parseDMY(str) {
  const m = String(str || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
}

function mapCompany(rawCompany) {
  const upper = String(rawCompany || '').trim().toUpperCase();
  if (upper.includes('JAI POLY PAN')) return { plant: 'JPPL', location: 'Jai Poly Pan Pvt. Ltd.' };
  if (upper.includes('POLYMED')) return { plant: 'Polymed', location: 'Polymed Ltd.' };
  if (upper.includes('DIVYA MANPOWER')) return { plant: 'Vitromed', location: 'Divya Manpower Services' };
  return { plant: 'Vitromed', location: 'Vitromed Healthcare' };
}

function mapDepartment(rawDept) {
  const clean = String(rawDept || '').trim().replace(/\s+/g, ' ');
  const upper = clean.toUpperCase();
  const directMap = {
    'I.T.': 'IT',
    'ACCOUNTS': 'Accounts',
    'PURCHASE DEPARTMENT': 'Purchase',
    'STORE': 'Store',
    'COMPONENT STORE': 'Store',
    'MARKETING': 'Marketing',
    'AVACARA': 'Avacara',
    'MAINTENANCE': 'Maintenance',
    'TOOL ROOM': 'Tool Room',
    'HR ADMIN': 'HRD',
    'QC': 'Quality Lab',
    'DISPATCH': 'ETO & Dispatch',
    'ETO': 'ETO & Dispatch',
    'PRODUCTION  PPC': 'Production',
    'PRODUCTION PPC': 'Production',
    'CT-1 ASSEMBLY': 'CT-1 Assembly',
    'CT-2': 'CT-2',
    'CR 1': 'CR-1',
    'I.V.': 'I.V.',
    'FRONT OFFICE STAFF': 'Front Office Staff',
    'CLEAN ROOM': 'Clean Room',
    'EXTRUDER MOULDING': 'Extruder Moulding',
    'INJECTION MOULDING': 'Injection Moulding',
    'BLOW MOLDING': 'Blow Molding',
    'HAND MOULDING FLESHING': 'Hand Moulding Fleshing',
    'REGULATORY AFFAIRS': 'Regulatory Affairs',
    'HOUSE KEEPING': 'House Keeping',
    'OPERATIONS': 'Operations',
    'PRINTING': 'Printing',
    'UROMETER': 'Urometer',
    'BLISTER': 'Blister',
    'MISC': 'Misc',
    'RAILWAY': 'JPPL',
    'DAMPER': 'JPPL',
  };
  return normalizeDepartmentName(directMap[upper] || toCleanTitleCase(clean));
}

// VIT- placeholder IDs that correspond directly to an HR paycode
const VIT_REMAP = {
  'OS1009': 'VIT-1294',    // Babu George -> Babu Kutty George
  'OS1147': 'VIT-1310',    // Alok Khandelwal
  'OS1143': 'VIT-1334',    // Manish Kumar Pareek
  'MISC0046': 'VIT-1393',  // Trilok Chandra Pandey
  'OS0005': 'VIT-1415',    // Rajesh Nair -> Rajesh R.
};

async function run() {
  const rows = HR_ROWS_TSV.trim().split('\n').map((line) => line.split('\t').map((s) => s.trim()));

  // Step 1: Resolve historical paycode collisions safely before updating
  // In old asset import, OS1017 had Mahendra Saini (Store) and OS1022 had Punit kumar (Production),
  // whereas HR Master has OS1017 = Puneet Kumar and OS1022 = Mahendra Kumar.
  const old1017 = await Employee.findOne({ employeeId: 'OS1017' });
  const old1022 = await Employee.findOne({ employeeId: 'OS1022' });
  if (old1017 && old1022 && /mahendra/i.test(old1017.name) && /punit|puneet/i.test(old1022.name)) {
    const tempCode = '__SWAP_OS1017__';
    await Employee.findByIdAndUpdate(old1017._id, { $set: { employeeId: tempCode, empCode: tempCode } });
    await Employee.findByIdAndUpdate(old1022._id, { $set: { employeeId: 'OS1017', empCode: 'OS1017' } });
    await Employee.findByIdAndUpdate(old1017._id, { $set: { employeeId: 'OS1022', empCode: 'OS1022' } });
    await Asset.updateMany({ assignedEmployeeId: old1022._id }, { $set: { empCode: 'OS1017' } });
    await Asset.updateMany({ assignedEmployeeId: old1017._id }, { $set: { empCode: 'OS1022' } });
    console.log('Swapped OS1017 (Puneet Kumar) <-> OS1022 (Mahendra Kumar) employee records while keeping each custodian’s assigned assets intact.');
  }

  // In old asset import, TS1101 was linked to Heera Lal (5 Production assets); HR Master has TS1101 = Swapan Shil (CR 1).
  // Preserve Heera Lal under a dedicated VIT code so his 5 assets remain linked to Heera Lal.
  const old1101 = await Employee.findOne({ employeeId: 'TS1101' });
  if (old1101 && /heera\s*lal/i.test(old1101.name)) {
    const fallbackCode = 'VIT-1437';
    const existingFallback = await Employee.findOne({ employeeId: fallbackCode });
    if (!existingFallback) {
      await Employee.findByIdAndUpdate(old1101._id, { $set: { employeeId: fallbackCode, empCode: fallbackCode } });
      await Asset.updateMany({ assignedEmployeeId: old1101._id }, { $set: { empCode: fallbackCode } });
      console.log(`Moved existing Heera Lal record (${old1101._id}) from TS1101 to ${fallbackCode} so TS1101 can be assigned cleanly to Swapan Shil.`);
    }
  }

  let createdCount = 0;
  let updatedCount = 0;
  const touchedDepartments = new Set();

  for (const [, rawCode, rawName, rawDoj, rawCompany, rawDept, rawDesig] of rows) {
    const employeeId = rawCode.trim().toUpperCase();
    const name = toCleanTitleCase(rawName);
    const joiningDate = parseDMY(rawDoj);
    const { plant, location } = mapCompany(rawCompany);
    const department = mapDepartment(rawDept);
    const designation = toCleanTitleCase(rawDesig);
    touchedDepartments.add(department);

    let existing = await Employee.findOne({ employeeId });
    if (!existing && VIT_REMAP[employeeId]) {
      existing = await Employee.findOne({ employeeId: VIT_REMAP[employeeId] });
      if (existing) {
        await Asset.updateMany({ assignedEmployeeId: existing._id }, { $set: { empCode: employeeId } });
      }
    }

    if (existing) {
      await Employee.findByIdAndUpdate(existing._id, {
        $set: {
          employeeId,
          empCode: employeeId,
          name,
          department,
          designation,
          plant,
          location,
          ...(joiningDate ? { joiningDate } : {}),
          status: existing.status || 'Active',
        },
      });
      updatedCount++;
    } else {
      await Employee.create({
        employeeId,
        empCode: employeeId,
        name,
        email: '',
        phone: '',
        sapId: '',
        department,
        designation,
        plant,
        location,
        ...(joiningDate ? { joiningDate } : {}),
        status: 'Active',
        allocatedAssetsCount: 0,
      });
      createdCount++;
    }
  }

  // Ensure all HR departments exist in Department master
  const existingDepts = await Department.find();
  const existingDeptNames = new Set(existingDepts.map((d) => String(d.name || '').toLowerCase()));
  const existingDeptCodes = new Set(existingDepts.map((d) => String(d.code || '').toUpperCase()));
  let deptCreated = 0;

  for (const deptName of touchedDepartments) {
    if (!deptName || existingDeptNames.has(deptName.toLowerCase())) continue;
    let baseCode = deptName.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'DEPT';
    let code = baseCode;
    let n = 1;
    while (existingDeptCodes.has(code)) {
      code = `${baseCode.slice(0, 4)}${n++}`;
    }
    await Department.create({
      name: deptName,
      code,
      manager: 'Head of Department',
      location: 'Vitromed',
    });
    existingDeptNames.add(deptName.toLowerCase());
    existingDeptCodes.add(code);
    deptCreated++;
  }

  // Recalculate allocatedAssetsCount for every employee accurately
  const allEmps = await Employee.find();
  for (const emp of allEmps) {
    const cnt = await Asset.countDocuments({ assignedEmployeeId: emp._id });
    if (emp.allocatedAssetsCount !== cnt) {
      await Employee.findByIdAndUpdate(emp._id, { $set: { allocatedAssetsCount: cnt } });
    }
  }

  console.log(`HR Employee Sync Complete -> Created: ${createdCount}, Updated: ${updatedCount}, Total Processed: ${rows.length}`);
  console.log(`New Departments Registered: ${deptCreated}`);
  console.log(`Total Employees in DB: ${allEmps.length}`);
}

run()
  .catch((err) => {
    console.error('Error upserting HR employees:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
