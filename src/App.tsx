import { useState, type FormEvent, type ReactNode } from "react";

type Role = "Admin" | "Doctor" | "Receptionist" | "Patient" | "Lab Technician" | "Pharmacist";
type View = "Overview" | "Patients" | "Doctors" | "Appointments" | "Queue" | "Consultations" | "Prescriptions" | "Billing" | "Lab" | "Pharmacy" | "Insurance" | "Reports" | "Notifications" | "Documents" | "Administration";
type Status = "Booked" | "Confirmed" | "Checked-In" | "In Consultation" | "Completed" | "Cancelled";
type Patient = { id: string; name: string; phone: string; age: number; allergies: string };
type Appointment = { id: number; patient: string; doctor: string; time: string; status: Status; token?: number; symptoms?: string; diagnosis?: string; notes?: string; medicine?: string; dosage?: string };
type Invoice = { id: number; patient: string; description: string; amount: number; paid: boolean };
type LabOrder = { id: number; patient: string; test: string; status: "Requested" | "Sample Collected" | "Processing" | "Completed" };

const roles: { name: Role; description: string; icon: string }[] = [
  { name: "Admin", description: "Clinic overview, reports and administration", icon: "AD" },
  { name: "Doctor", description: "Consultations, prescriptions and patient history", icon: "DR" },
  { name: "Receptionist", description: "Register patients, book visits and manage billing", icon: "RC" },
  { name: "Patient", description: "Book a visit and explore your health records", icon: "PT" },
  { name: "Lab Technician", description: "Track sample collection and test progress", icon: "LB" },
  { name: "Pharmacist", description: "Review prescriptions and medicine stock", icon: "PH" },
];

const permissions: Record<Role, View[]> = {
  Admin: ["Overview", "Patients", "Doctors", "Appointments", "Queue", "Prescriptions", "Billing", "Lab", "Pharmacy", "Insurance", "Reports", "Notifications", "Documents", "Administration"],
  Doctor: ["Overview", "Patients", "Appointments", "Queue", "Consultations", "Prescriptions", "Lab", "Documents"],
  Receptionist: ["Overview", "Patients", "Doctors", "Appointments", "Queue", "Billing", "Insurance"],
  Patient: ["Overview", "Doctors", "Appointments", "Prescriptions", "Billing", "Lab", "Documents"],
  "Lab Technician": ["Overview", "Lab"],
  Pharmacist: ["Overview", "Prescriptions", "Pharmacy"],
};

const doctors = [
  { name: "Dr. Maya Shah", specialty: "General Physician", hours: "9:00 AM - 5:00 PM", fee: 600 },
  { name: "Dr. Arjun Mehta", specialty: "Cardiologist", hours: "10:00 AM - 3:00 PM", fee: 900 },
  { name: "Dr. Neha Kapoor", specialty: "Dermatologist", hours: "11:00 AM - 4:00 PM", fee: 800 },
];
const initialPatients: Patient[] = [
  { id: "P-1001", name: "Asha Rao", phone: "555-0101", age: 32, allergies: "None recorded" },
  { id: "P-1002", name: "Rohan Mehta", phone: "555-0102", age: 45, allergies: "Penicillin" },
  { id: "P-1003", name: "Tara Sen", phone: "555-0103", age: 26, allergies: "None recorded" },
];
const initialAppointments: Appointment[] = [
  { id: 1, patient: "Asha Rao", doctor: "Dr. Maya Shah", time: "09:30", status: "Checked-In", token: 1, symptoms: "Fever and headache" },
  { id: 2, patient: "Rohan Mehta", doctor: "Dr. Maya Shah", time: "10:00", status: "Confirmed" },
  { id: 3, patient: "Tara Sen", doctor: "Dr. Arjun Mehta", time: "10:30", status: "Booked" },
  { id: 4, patient: "Asha Rao", doctor: "Dr. Maya Shah", time: "Previous visit", status: "Completed", diagnosis: "Viral infection", notes: "Rest and follow-up if symptoms persist.", medicine: "Paracetamol", dosage: "500 mg after food" },
];
const initialInvoices: Invoice[] = [
  { id: 101, patient: "Asha Rao", description: "Consultation", amount: 600, paid: false },
  { id: 102, patient: "Rohan Mehta", description: "Consultation and CBC", amount: 1000, paid: true },
];
const labSteps: LabOrder["status"][] = ["Requested", "Sample Collected", "Processing", "Completed"];
const initialLabs: LabOrder[] = [
  { id: 201, patient: "Asha Rao", test: "Complete blood count", status: "Processing" },
  { id: 202, patient: "Rohan Mehta", test: "Blood sugar", status: "Requested" },
];
const initialStock = [
  { name: "Paracetamol 500 mg", quantity: 120, batch: "B-100", expiry: "Aug 2027" },
  { name: "Amoxicillin 250 mg", quantity: 12, batch: "B-101", expiry: "Jan 2027" },
  { name: "Cetirizine 10 mg", quantity: 64, batch: "B-102", expiry: "Oct 2027" },
];

function Table({ headings, children }: { headings: string[]; children: ReactNode }) {
  return <div className="demo-table-wrap"><table className="demo-table"><thead><tr>{headings.map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

function Badge({ children }: { children: ReactNode }) {
  return <span className="demo-badge">{children}</span>;
}

export default function Demo() {
  const [role, setRole] = useState<Role | null>(null);
  const [view, setView] = useState<View>("Overview");
  const [patients, setPatients] = useState(initialPatients);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [labs, setLabs] = useState(initialLabs);
  const [stock, setStock] = useState(initialStock);
  const [message, setMessage] = useState("");

  const visibleAppointments = appointments.filter((a) => role === "Patient" ? a.patient === "Asha Rao" : role === "Doctor" ? a.doctor === "Dr. Maya Shah" : true);
  const visibleInvoices = invoices.filter((i) => role !== "Patient" || i.patient === "Asha Rao");
  const visibleLabs = labs.filter((l) => role !== "Patient" || l.patient === "Asha Rao");
  const prescriptions = visibleAppointments.filter((a) => a.medicine);
  const todayAppointments = appointments.filter((a) => a.time !== "Previous visit");
  const waiting = todayAppointments.filter((a) => a.status === "Checked-In");
  const revenue = invoices.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0);

  function chooseRole(nextRole: Role) {
    setRole(nextRole);
    setView("Overview");
    setMessage("");
  }
  function navigate(nextView: View) {
    setView(nextView);
    setMessage("");
  }
  function addPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const age = Number(data.get("age"));
    if (!name || !phone || !Number.isInteger(age) || age < 0 || age > 120) {
      setMessage("Enter a name, phone and valid age.");
      return;
    }
    if (patients.some((patient) => patient.name.toLowerCase() === name.toLowerCase())) {
      setMessage("That demo patient name already exists.");
      return;
    }
    setPatients((items) => [...items, { id: `P-${1001 + items.length}`, name, phone, age, allergies: "None recorded" }]);
    form.reset();
    setMessage("Demo patient added for this session.");
  }
  function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const patient = role === "Patient" ? "Asha Rao" : String(data.get("patient"));
    const doctor = String(data.get("doctor"));
    const time = String(data.get("time"));
    if (!patients.some((item) => item.name === patient) || !doctors.some((item) => item.name === doctor) || !time) {
      setMessage("Choose a patient, doctor and time.");
      return;
    }
    if (appointments.some((a) => a.doctor === doctor && a.time === time && a.status !== "Cancelled")) {
      setMessage("That doctor already has an appointment at this time.");
      return;
    }
    setAppointments((items) => [...items, { id: Math.max(0, ...items.map((item) => item.id)) + 1, patient, doctor, time, status: "Booked" }]);
    form.reset();
    setMessage("Demo appointment booked.");
  }
  function updateStatus(id: number, status: Status) {
    const nextToken = Math.max(0, ...appointments.map((item) => item.token ?? 0)) + 1;
    setAppointments((items) => items.map((item) => item.id === id ? { ...item, status, token: status === "Checked-In" ? item.token ?? nextToken : item.token } : item));
    setMessage(status === "Checked-In" ? `Patient checked in with token ${nextToken}.` : `Appointment marked ${status.toLowerCase()}.`);
  }
  function saveVisit(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const symptoms = String(data.get("symptoms") ?? "").trim();
    const diagnosis = String(data.get("diagnosis") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const medicine = String(data.get("medicine") ?? "").trim();
    const dosage = String(data.get("dosage") ?? "").trim();
    if (!symptoms || !diagnosis || !notes || Boolean(medicine) !== Boolean(dosage)) {
      setMessage("Complete the consultation and both medicine fields, if prescribing.");
      return;
    }
    setAppointments((items) => items.map((item) => item.id === id ? { ...item, symptoms, diagnosis, notes, medicine, dosage, status: "Completed" } : item));
    setMessage("Demo consultation saved and appointment completed.");
  }
  function addInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const patient = String(data.get("patient"));
    const description = String(data.get("description") ?? "").trim();
    const amount = Number(data.get("amount"));
    if (!patients.some((item) => item.name === patient) || !description || !Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid patient, charge and amount.");
      return;
    }
    setInvoices((items) => [...items, { id: Math.max(100, ...items.map((item) => item.id)) + 1, patient, description, amount, paid: false }]);
    form.reset();
    setMessage("Demo invoice created. No payment has been processed.");
  }

  if (!role) return <main className="demo-landing">
    <div className="demo-role-panel">
      <div className="demo-brand"><span>+</span><strong>ClinicCare</strong></div>
      <p className="demo-eyebrow">DEMO ACCESS</p>
      <h1>Choose your role</h1>
      <p className="demo-muted">Explore a clinic workspace with sample data. No login or database is required.</p>
      <div className="demo-warning">Demonstration only. Do not enter real patient information. Changes are lost when you refresh.</div>
      <div className="demo-role-options">{roles.map((item) => <button key={item.name} type="button" onClick={() => chooseRole(item.name)}><span className="demo-role-icon">{item.icon}</span><span><strong>{item.name}</strong><small>{item.description}</small></span><b aria-hidden="true">→</b></button>)}</div>
    </div>
  </main>;

  return <div className="demo-shell">
    <aside className="demo-sidebar">
      <div className="demo-brand"><span>+</span><strong>ClinicCare</strong></div>
      <p className="demo-nav-heading">WORKSPACE</p>
      <nav aria-label="Demo navigation">{permissions[role].map((item) => <button type="button" key={item} className={view === item ? "active" : ""} onClick={() => navigate(item)}>{item}</button>)}</nav>
      <div className="demo-side-bottom"><small>DEMO MODE</small><strong>{role}</strong><button type="button" onClick={() => { setRole(null); setMessage(""); }}>Change role</button></div>
    </aside>
    <main className="demo-main">
      <header className="demo-header"><div><small>ClinicCare · Sample Clinic</small><h1>{view}</h1></div><div className="demo-header-actions"><span>{role}</span><button type="button" className="demo-outline" onClick={() => { setRole(null); setMessage(""); }}>Change role</button><Badge>Demo</Badge></div></header>
      <div className="demo-content">
        <div className="demo-warning">Synthetic data only. Changes last until refresh; no messages or payments are sent.</div>
        {message && <div className="demo-message" role="status">{message}</div>}

        {view === "Overview" && <>
          <div className="demo-intro"><div><p className="demo-eyebrow">WELCOME TO YOUR WORKSPACE</p><h2>{role} dashboard</h2><p className="demo-muted">A snapshot of the sample clinic today.</p></div><button type="button" onClick={() => navigate(role === "Lab Technician" ? "Lab" : role === "Pharmacist" ? "Pharmacy" : "Appointments")}>Open workspace</button></div>
          <div className="demo-metrics">
            {[["Today's appointments", todayAppointments.length], ["Patients waiting", waiting.length], ["Completed visits", todayAppointments.filter((a) => a.status === "Completed").length], ["Collected revenue", `₹${revenue.toLocaleString("en-IN")}`]].map(([label, value]) => <div className="demo-card demo-metric" key={label}><small>{label}</small><strong>{value}</strong><span>Sample clinic</span></div>)}
          </div>
          <div className="demo-grid"><section className="demo-card"><div className="demo-section-head"><div><p className="demo-eyebrow">TODAY</p><h3>Appointment activity</h3></div>{permissions[role].includes("Appointments") && <button className="demo-link" type="button" onClick={() => navigate("Appointments")}>View all →</button>}</div><Table headings={["Time", "Patient", "Doctor", "Status"]}>{visibleAppointments.filter((a) => a.time !== "Previous visit").map((a) => <tr key={a.id}><td>{a.time}</td><td>{a.patient}</td><td>{a.doctor}</td><td><Badge>{a.status}</Badge></td></tr>)}</Table></section>
          <section className="demo-card"><p className="demo-eyebrow">AT A GLANCE</p><h3>Clinic services</h3><div className="demo-service"><span>Doctors in directory</span><strong>{doctors.length}</strong></div><div className="demo-service"><span>Lab orders in progress</span><strong>{labs.filter((l) => l.status !== "Completed").length}</strong></div><div className="demo-service"><span>Unpaid invoices</span><strong>{invoices.filter((i) => !i.paid).length}</strong></div><div className="demo-service"><span>Low-stock medicines</span><strong>{stock.filter((s) => s.quantity < 20).length}</strong></div></section></div>
        </>}

        {view === "Patients" && <section className="demo-card"><div className="demo-section-head"><div><p className="demo-eyebrow">PATIENT MANAGEMENT</p><h3>Patient directory</h3></div></div>
          {(role === "Admin" || role === "Receptionist") && <details><summary>Register demo patient</summary><form onSubmit={addPatient} className="demo-form"><label>Full name<input name="name" required maxLength={80} /></label><label>Phone<input name="phone" required maxLength={30} /></label><label>Age<input name="age" type="number" min="0" max="120" required /></label><button>Add patient</button></form></details>}
          <Table headings={["Patient ID", "Name", "Age", "Phone", "Allergies"]}>{patients.map((p) => <tr key={p.id}><td>{p.id}</td><td><strong>{p.name}</strong></td><td>{p.age}</td><td>{p.phone}</td><td>{p.allergies}</td></tr>)}</Table></section>}

        {view === "Doctors" && <section className="demo-card"><p className="demo-eyebrow">OUR TEAM</p><h3>Doctors &amp; availability</h3><div className="demo-doctors">{doctors.map((d) => <div className="demo-doctor" key={d.name}><div className="demo-avatar">Dr</div><div><strong>{d.name}</strong><p>{d.specialty}</p><small>{d.hours} · ₹{d.fee}</small></div></div>)}</div><p className="demo-muted">Availability is illustrative, not a live schedule.</p></section>}

        {view === "Appointments" && <section className="demo-card"><p className="demo-eyebrow">SCHEDULING</p><h3>Appointments</h3>
          {(role === "Admin" || role === "Receptionist" || role === "Patient") && <details><summary>Book demo appointment</summary><form onSubmit={book} className="demo-form">{role !== "Patient" && <label>Patient<select name="patient">{patients.map((p) => <option key={p.id}>{p.name}</option>)}</select></label>}<label>Doctor<select name="doctor">{doctors.map((d) => <option key={d.name}>{d.name}</option>)}</select></label><label>Time today<input name="time" type="time" required /></label><button>Book appointment</button></form></details>}
          <Table headings={["Time", "Patient", "Doctor", "Status", "Action"]}>{visibleAppointments.map((a) => <tr key={a.id}><td>{a.time}</td><td>{a.patient}</td><td>{a.doctor}</td><td><Badge>{a.status}</Badge></td><td>{(role === "Admin" || role === "Receptionist") && ["Booked", "Confirmed"].includes(a.status) && <button className="demo-small" type="button" onClick={() => updateStatus(a.id, "Checked-In")}>Check in</button>}{(role === "Patient" || role === "Receptionist" || role === "Admin") && ["Booked", "Confirmed"].includes(a.status) && <button className="demo-small demo-outline" type="button" onClick={() => updateStatus(a.id, "Cancelled")}>Cancel</button>}</td></tr>)}</Table></section>}

        {view === "Queue" && <section className="demo-card"><p className="demo-eyebrow">RECEPTION</p><h3>Doctor queue</h3><p className="demo-muted">Tokens are generated when a patient is checked in.</p><Table headings={["Token", "Patient", "Doctor", "Status"]}>{appointments.filter((a) => a.token && ["Checked-In", "In Consultation"].includes(a.status) && (role !== "Doctor" || a.doctor === "Dr. Maya Shah")).map((a) => <tr key={a.id}><td>#{a.token}</td><td>{a.patient}</td><td>{a.doctor}</td><td><Badge>{a.status}</Badge></td></tr>)}</Table>{waiting.length === 0 && <p className="demo-muted">No patients waiting.</p>}</section>}

        {view === "Consultations" && <section className="demo-card"><p className="demo-eyebrow">DOCTOR WORKSPACE</p><h3>Consultation notes</h3><p className="demo-muted">Select an appointment to record a simulated visit for Dr. Maya Shah.</p>{visibleAppointments.filter((a) => a.status !== "Cancelled").map((a) => <details key={a.id}><summary>{a.patient} · {a.time} · {a.status}</summary><form onSubmit={(event) => saveVisit(event, a.id)} className="demo-form"><label>Symptoms<textarea name="symptoms" defaultValue={a.symptoms} required /></label><label>Diagnosis<input name="diagnosis" defaultValue={a.diagnosis} required /></label><label>Notes<textarea name="notes" defaultValue={a.notes} required /></label><label>Medicine (optional)<input name="medicine" defaultValue={a.medicine} /></label><label>Dosage and instructions<input name="dosage" defaultValue={a.dosage} /></label><button>Save &amp; complete visit</button></form></details>)}</section>}

        {view === "Prescriptions" && <section className="demo-card"><p className="demo-eyebrow">MEDICATIONS</p><h3>Prescriptions</h3><Table headings={["Patient", "Doctor", "Medicine", "Dosage", "Diagnosis"]}>{prescriptions.map((a) => <tr key={a.id}><td>{a.patient}</td><td>{a.doctor}</td><td>{a.medicine}</td><td>{a.dosage}</td><td>{a.diagnosis}</td></tr>)}</Table>{!prescriptions.length && <p className="demo-muted">No sample prescriptions yet.</p>}<p className="demo-footnote">Demo display only; PDF generation and signature verification are not available here.</p></section>}

        {view === "Billing" && <section className="demo-card"><p className="demo-eyebrow">FINANCE</p><h3>Invoices &amp; payments</h3>{(role === "Admin" || role === "Receptionist") && <details><summary>Create demo invoice</summary><form onSubmit={addInvoice} className="demo-form"><label>Patient<select name="patient">{patients.map((p) => <option key={p.id}>{p.name}</option>)}</select></label><label>Charge<input name="description" required /></label><label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" required /></label><button>Create invoice</button></form></details>}<Table headings={["Invoice", "Patient", "Charge", "Amount", "Status", "Action"]}>{visibleInvoices.map((i) => <tr key={i.id}><td>INV-{i.id}</td><td>{i.patient}</td><td>{i.description}</td><td>₹{i.amount.toFixed(2)}</td><td><Badge>{i.paid ? "Paid" : "Unpaid"}</Badge></td><td>{!i.paid && (role === "Admin" || role === "Receptionist") && <button className="demo-small" type="button" onClick={() => { setInvoices((items) => items.map((item) => item.id === i.id ? { ...item, paid: true } : item)); setMessage("Demo invoice marked paid. No payment was processed."); }}>Mark paid</button>}</td></tr>)}</Table></section>}

        {view === "Lab" && <section className="demo-card"><p className="demo-eyebrow">LABORATORY</p><h3>Test orders</h3><Table headings={["Order", "Patient", "Test", "Status", "Action"]}>{visibleLabs.map((l) => <tr key={l.id}><td>LAB-{l.id}</td><td>{l.patient}</td><td>{l.test}</td><td><Badge>{l.status}</Badge></td><td>{role === "Lab Technician" && l.status !== "Completed" && <button className="demo-small" type="button" onClick={() => { setLabs((items) => items.map((item) => item.id === l.id ? { ...item, status: labSteps[labSteps.indexOf(item.status) + 1] } : item)); setMessage("Demo lab status updated; no report was uploaded."); }}>Next step</button>}</td></tr>)}</Table><p className="demo-footnote">Lab orders and results are illustrative; file uploads are not available.</p></section>}

        {view === "Pharmacy" && <section className="demo-card"><p className="demo-eyebrow">PHARMACY</p><h3>Medicine inventory</h3><Table headings={["Medicine", "Quantity", "Batch", "Expiry", "Status", "Action"]}>{stock.map((s) => <tr key={s.batch}><td>{s.name}</td><td>{s.quantity}</td><td>{s.batch}</td><td>{s.expiry}</td><td><Badge>{s.quantity < 20 ? "Low stock" : "In stock"}</Badge></td><td>{role === "Pharmacist" && <button className="demo-small" disabled={s.quantity === 0} type="button" onClick={() => { setStock((items) => items.map((item) => item.batch === s.batch ? { ...item, quantity: item.quantity - 1 } : item)); setMessage("Demo stock adjusted; no medicine was dispensed."); }}>Issue 1</button>}</td></tr>)}</Table></section>}

        {view === "Insurance" && <section className="demo-card"><p className="demo-eyebrow">COVERAGE</p><h3>Insurance claims</h3><Table headings={["Patient", "Provider", "Policy", "Claim status"]}><tr><td>Asha Rao</td><td>Sample Health</td><td>DEMO-1042</td><td><Badge>Submitted</Badge></td></tr><tr><td>Rohan Mehta</td><td>Example Care</td><td>DEMO-1086</td><td><Badge>Approved</Badge></td></tr></Table><p className="demo-footnote">Sample claims only; no insurer integration.</p></section>}

        {view === "Reports" && <section className="demo-card"><p className="demo-eyebrow">ANALYTICS</p><h3>Clinic reports</h3><div className="demo-metrics demo-report-metrics">{[["Appointments", todayAppointments.length], ["Completed visits", todayAppointments.filter((a) => a.status === "Completed").length], ["Collected", `₹${revenue.toLocaleString("en-IN")}`], ["Outstanding", `₹${invoices.filter((i) => !i.paid).reduce((sum, i) => sum + i.amount, 0).toLocaleString("en-IN")}`]].map(([label, value]) => <div className="demo-metric" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><h3>Appointments by doctor</h3><Table headings={["Doctor", "Specialization", "Appointments"]}>{doctors.map((d) => <tr key={d.name}><td>{d.name}</td><td>{d.specialty}</td><td>{todayAppointments.filter((a) => a.doctor === d.name).length}</td></tr>)}</Table></section>}

        {view === "Notifications" && <section className="demo-card"><p className="demo-eyebrow">COMMUNICATIONS</p><h3>Notification channels</h3><div className="demo-doctors">{["SMS reminders", "Email", "WhatsApp"].map((item) => <div className="demo-doctor" key={item}><div className="demo-avatar">!</div><div><strong>{item}</strong><p>Not configured</p><small>No messages are sent in demo mode.</small></div></div>)}</div></section>}
        {view === "Documents" && <section className="demo-card"><p className="demo-eyebrow">RECORDS</p><h3>Documents</h3><p className="demo-muted">Documents and report uploads are not available in this demo. No files are stored or shared.</p></section>}
        {view === "Administration" && <section className="demo-card"><p className="demo-eyebrow">ACCESS</p><h3>Demo roles</h3><Table headings={["Role", "Workspace access"]}>{roles.map((item) => <tr key={item.name}><td>{item.name}</td><td>{permissions[item.name].join(", ")}</td></tr>)}</Table><p className="demo-footnote">Role selection is for demonstration and does not provide authentication or security.</p></section>}
      </div>
    </main>
  </div>;
}
