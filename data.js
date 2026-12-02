/* All data below is taken from the resume. No metrics are invented. */
const SKILLS = {
  "Data Center Ops": ["Data Center Operations","Rack & Stack","Server Installation","Server Deployment","Hardware Decommissioning","Remote Hands Support","Smart Hands Support","Equipment Provisioning"],
  "Server Hardware": ["Dell PowerEdge","HPE ProLiant","Lenovo ThinkSystem","Server Hardware Troubleshooting","Hardware Break/Fix","RAID Configuration","BIOS/UEFI","Firmware Updates"],
  "Networking": ["Cisco Catalyst","Cisco Nexus","Network Switches","Routers","TCP/IP","Ethernet","VLAN","Layer 1 Troubleshooting"],
  "Cabling & Fiber": ["Cat5e","Cat6","Cat6a","Single-Mode Fiber (SMF)","Multi-Mode Fiber (MMF)","OM3/OM4","OS1/OS2","Fiber Optic Installation","Fiber Termination","Patch Panels","Cross-Connects","Cable Management"],
  "Testing Tools": ["OTDR","Optical Power Meter","Fluke Cable Tester","Light Source Tester","TDR","Fiber Loss Testing","Copper Cable Testing"],
  "Power & Cooling": ["UPS Systems","Power Distribution Units (PDU)","Remote Power Panels (RPP)","Redundant Power Systems","Power Monitoring","CRAC/CRAH"],
  "Incident & Maintenance": ["Preventive Maintenance","Corrective Maintenance","Incident Management","Change Management","Hardware Replacement","Root Cause Analysis (RCA)","SLA Management","Capacity Management"],
  "Documentation": ["DCIM","ServiceNow","Microsoft Visio","Rack Elevation Diagrams","Asset Inventory","Technical Documentation","SOPs","TIA-568","TIA-942"]
};

const ROLES = [
  { id:"cap", org:"Capital One", place:"McLean, VA", title:"Data Center Technician · Break/Fix",
    start:"2025-02", end:null, color:"#22d3ee",
    domains:["Data Center Ops","Server Hardware","Networking","Testing Tools","Power & Cooling","Incident & Maintenance","Documentation"],
    bullets:[
      "Rack & stack, server installation and deployment for Dell and HPE infrastructure",
      "Dell PowerEdge and HPE ProLiant troubleshooting, break/fix and component replacement",
      "RAID configuration, BIOS/UEFI verification and firmware updates",
      "Cisco Catalyst/Nexus, switch and router connectivity: TCP/IP, Ethernet, VLAN, Layer 1",
      "SMF/MMF fault diagnosis with OTDR, optical power meter and fiber loss testing",
      "UPS, PDU and RPP upkeep, redundant power validation, power monitoring, CRAC/CRAH support",
      "Incident, change, preventive and corrective maintenance with RCA inside SLA requirements",
      "DCIM and ServiceNow tracking, asset inventory, Visio rack diagrams"
    ]},
  { id:"att", org:"AT&T", place:"Bloomington, MN", title:"Data Center Technician Intern",
    start:"2024-01", end:"2024-12", color:"#8b5cf6",
    domains:["Data Center Ops","Server Hardware","Networking","Cabling & Fiber","Power & Cooling","Incident & Maintenance","Documentation"],
    bullets:[
      "Supported senior technicians with rack & stack, installs and infrastructure maintenance",
      "Dell PowerEdge, HPE ProLiant and Lenovo ThinkSystem inspections and basic troubleshooting",
      "Structured cabling on Cat6, Cat6a, SMF and MMF: routing, patching, labeling, termination",
      "Cisco Catalyst/Nexus connectivity checks and VLAN verification under supervision",
      "UPS, PDU and RPP inspections following safety procedures",
      "Remote hands: power cycling, SFP/SFP+ replacement assistance, cable tracing",
      "Updated asset inventory, Visio rack diagrams and maintenance records"
    ]},
  { id:"wip", org:"Wipro", place:"Hyderabad, India", title:"IT Support & Hardware Analyst · Data Center Operations",
    start:"2021-04", end:"2023-07", color:"#f59e0b",
    domains:["Data Center Ops","Server Hardware","Networking","Cabling & Fiber","Testing Tools","Incident & Maintenance","Documentation"],
    bullets:[
      "Daily data center operations, rack preparation, installs and hardware maintenance",
      "Copper and fiber cabling on Cat6, Cat6a, SMF and MMF: routing, termination, patching",
      "OTDR and optical power meter testing to find attenuation and restore connectivity",
      "Switch and router connectivity, physical interface checks, Ethernet link troubleshooting",
      "Hardware replacement, server power cycling, transceiver replacement, preventive maintenance",
      "Maintained equipment records, infrastructure layouts and operational procedures"
    ]}
];

/* Core competencies: wording and keywords taken from the resume summary and skills */
const COMPETENCIES = [
  { k:"srv", t:"Server Break/Fix", d:"Install, troubleshoot and restore Dell and HPE servers; Lenovo maintenance support.", tags:["RAID","BIOS/UEFI","Firmware"] },
  { k:"fib", t:"Fiber & Structured Cabling", d:"SMF/MMF and copper runs: routing, termination, cross-connects.", tags:["OS1/OS2","OM3/OM4","Cat6a"] },
  { k:"net", t:"Layer 1 Networking", d:"Physical connectivity on Cisco Catalyst and Nexus gear.", tags:["SFP/SFP+","VLAN","TCP/IP"] },
  { k:"pwr", t:"Power & Cooling", d:"UPS, PDU and RPP upkeep with redundant power validation.", tags:["Power Monitoring","CRAC/CRAH","RPP"] },
  { k:"inc", t:"Incident & SLA", d:"Incident, change and preventive maintenance with RCA.", tags:["RCA","Change Mgmt","SLA"] },
  { k:"doc", t:"DCIM & Documentation", d:"Asset inventory, rack elevation diagrams and SOPs.", tags:["ServiceNow","Visio","TIA-942"] }
];

const PLATFORMS = ["Dell PowerEdge","HPE ProLiant","Lenovo ThinkSystem","Cisco Catalyst","Cisco Nexus","ServiceNow","DCIM","Microsoft Visio","TIA-568","TIA-942"];

const EDU = { school:"Concordia University Saint Paul", degree:"M.S. Information Technology Engineering", start:"2023-08", end:"2024-12", gpa:3.8 };

const TOOLS = [
  { n:"OTDR", d:"Locates fiber breaks and attenuation along a link." },
  { n:"Optical Power Meter", d:"Measures optical signal level to confirm link quality." },
  { n:"Light Source Tester", d:"Paired with a power meter for fiber loss testing." },
  { n:"Fluke Cable Tester", d:"Certifies copper cabling." },
  { n:"TDR", d:"Finds faults along copper cable runs." },
  { n:"Fiber Loss Testing", d:"Verifies insertion loss on SMF/MMF links." },
  { n:"Copper Cable Testing", d:"Validates Cat5e/Cat6/Cat6a runs." }
];

/* Rack units: illustrative layout from equipment named in the resume */
const RACK = [
  { id:"nexus", label:"Cisco Nexus Switch", u:1, cls:"net", roles:["cap","att"], info:"Connectivity checks and Layer 1 troubleshooting involving Cisco Nexus equipment." },
  { id:"cat", label:"Cisco Catalyst Switch", u:1, cls:"net", roles:["cap","att"], info:"Catalyst switch connectivity, TCP/IP, Ethernet and VLAN validation." },
  { id:"fpp", label:"Fiber Patch Panel · SMF/MMF", u:1, cls:"cab", roles:["att","wip"], info:"Fiber routing, patching, labeling and termination on SMF and MMF. Skills list OM3/OM4 and OS1/OS2." },
  { id:"cpp", label:"Copper Patch Panel · Cat6/Cat6a", u:1, cls:"cab", roles:["att","wip"], info:"Copper cabling on Cat6 and Cat6a: routing, termination, patching and cable management." },
  { id:"dell", label:"Dell PowerEdge", u:2, cls:"srv", roles:["cap","att"], info:"Installation, troubleshooting, break/fix, component replacement, RAID and firmware updates." },
  { id:"hpe", label:"HPE ProLiant", u:2, cls:"srv", roles:["cap","att"], info:"Installation, troubleshooting, break/fix and component replacement." },
  { id:"len", label:"Lenovo ThinkSystem", u:2, cls:"srv", roles:["att"], info:"Maintenance support: hardware inspections, component identification, basic troubleshooting." },
  { id:"pdu", label:"PDU / RPP", u:1, cls:"pwr", roles:["cap","att"], info:"Maintained and inspected PDU and RPP infrastructure, with power monitoring." },
  { id:"ups", label:"UPS · Redundant Power", u:2, cls:"pwr", roles:["cap","att"], info:"UPS upkeep and validation of redundant power systems." }
];

const FLOW = [
  { t:"Detect", d:"Incident arrives through ServiceNow or monitoring, then gets logged and prioritized against SLA." },
  { t:"Layer 1 check", d:"Verify physical interfaces, transceivers (SFP/SFP+) and patching on the affected switch or router." },
  { t:"Test the link", d:"Use an optical power meter and fiber loss testing; OTDR for SMF/MMF faults, Fluke/TDR for copper." },
  { t:"Locate fault", d:"Identify where attenuation or signal degradation occurs along the link." },
  { t:"Restore", d:"Re-terminate, replace transceiver or cable, then validate connectivity and signal quality." },
  { t:"RCA & document", d:"Root cause analysis, update DCIM, asset inventory, Visio diagrams and close the ticket." }
];
