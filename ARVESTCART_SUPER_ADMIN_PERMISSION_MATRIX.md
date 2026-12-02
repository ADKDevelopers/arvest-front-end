# ArvestCart — Super Admin Permission Matrix

| Module / Capability | Super Admin (`super_admin`) | Admin (`admin`, client-scoped) | Supervisor (`supervisor`, client-scoped) |
| :--- | :--- | :--- | :--- |
| Platform Dashboard & Revenue Analytics | Full Access | Denied | Denied |
| Client Management & Client Details | Full Access | Denied | Denied |
| Admin Account Creation & Permissions | Full Access | Denied | Denied |
| Supervisor Account Creation | Full Access | Own Client Only (`settings:manage`) | Denied |
| Feature Management (Enable / Disable) | Full Access | Denied | Denied |
| Global Customer Management | Full Access | Denied (moved to Super Admin) | Denied |
| Warehouse & Service Radius Management | Full Access | Denied (moved to Super Admin) | Denied |
| Audit Logs & Audit Log Reports | Full Access (Read & Export) | Denied | Denied |
| Orders, Vendors, Delivery Partners, Returns | Platform Oversight | Own Client (if permitted) | Denied |
| Dispatch Center & Delivery Scheduling | Platform Oversight | Own Client (if feature enabled + permitted) | Scheduling View (if feature enabled) |
| Products, Inventory, Categories, Pricing | Platform Oversight | Own Client (if permitted) | Own Client Operational Access |
| App Visibility & Preview | Platform Oversight | Denied | Own Client Access |
| Reports & Analytics | Platform Revenue Reports | Own Client (if feature enabled) | Restricted Operational Tabs |
