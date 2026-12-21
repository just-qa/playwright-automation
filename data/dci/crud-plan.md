# DCI - CRUD plan (generated from tbl_modules)

Generated 2026-12-21T02:38:18.003Z | windows: 23 | leaf modules: 1023

| Action | Meaning |
| :-- | :-- |
| MASTER | full Create > Search > Edit > Verify |
| TRANSACTION | create draft + search + edit (never post/approve/void) |
| PROCESS | load only (batch/destructive) |
| REPORT / VIEW / LOAD | load & verify only |

Capabilities column: V=view N=new E=edit P=print D=delete X=void S=post A=approve

Totals: MASTER=362, LOAD=234, PROCESS=3, REPORT=286, VIEW=10, TRANSACTION=128

## Administration (MASTER 37, LOAD 10, PROCESS 1, REPORT 7)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Administration > Company | MASTER | VEP |  | Partial CRUD (Edit only) |
| Administration > Branch Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Branches | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > FAQs | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Barangays | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Municipalities | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Cities | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Provinces | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Regions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Areas | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Addresses > Countries | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Document Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Device Mappings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Device DB Integration | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Import Text File Templates | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Contact Number Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Series | MASTER | VEP |  | Partial CRUD (Edit only) |
| Administration > Master Files > Series Formats | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > SEMF Field Templates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Shipping Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Signatory Designations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Couriers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Forwarders | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Master Files > Delivery Modes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > Module Setups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Security > Security Questions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > Account Policy | MASTER | VE |  | Partial CRUD (Edit only) |
| Administration > Security > Password Manager | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Administration > Security > Database Backup Manager | PROCESS | V |  | Batch/destructive process - load only (never auto-executed) |
| Administration > Security > SMTP Setup | MASTER | VE |  | Partial CRUD (Edit only) |
| Administration > Security > OAuth2 Setup | MASTER | VE |  | Partial CRUD (Edit only) |
| Administration > Security > User Device Information | MASTER | VEP |  | Partial CRUD (Edit only) |
| Administration > Security > Users | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > Access Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > Access Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Security > ESS Configuration | MASTER | VE |  | Partial CRUD (Edit only) |
| Administration > Time Capturing Devices > Device Management | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Time Capturing Devices > Device Models | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Signatory Setup | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Preference | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > ESS > Filing Notification Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > Administration > Email Password Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > Administration > Forgot Password Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > Human Resource Management > End of Contract Notification Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > Human Resource Management > Birthday Notification Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Templates > Human Resource Management > Regularization Notification Content | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Administration > Utilities > Geofencing Locations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Administration > Reports > Device Uploader Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > User Access Rights | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > Group Access Rights | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > User Login Logs | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > Password History | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > IP Address Time In and Out Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Administration > Reports > FAQs Report > Spreadsheet > EC | REPORT |  |  | Report - open & verify it loads, no data entry |

## Human Resource Management (VIEW 1, MASTER 82, TRANSACTION 8, LOAD 2, REPORT 22)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Human Resource Management > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Human Resource Management > Master Files > Employees | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Academic Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Additional Fields | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Affiliations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Age Generations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Awards | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Citizenships | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Civil Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Clearance Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Clients | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Coaching Log Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Competence Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Contact Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Cost Centers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Courses | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Department Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Departments | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Divisions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Educational Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Employee Groups | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Employee ID Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Employment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Equipment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Ethnicities | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Examinations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Genders | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Job Grades | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Job Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Job Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Memo Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Nationalities | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Offense Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > On Boardings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Payout Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Performance Appraisal Setup | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Positions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Relationships | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Religions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Request Types | MASTER | VEP |  | Partial CRUD (Edit only) |
| Human Resource Management > Master Files > Roles | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Salary Grades | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Salary Increase Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Salary Rate Types | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Salutations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Schools | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Sections | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Separation Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Skill Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Teams | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Training Classifications | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Training Courses | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Training Locations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Training Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Training Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > Work Locations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Master Files > PAN Pay Items | MASTER | VE |  | Partial CRUD (Edit only) |
| Human Resource Management > Employee Management > Employee Transfer and Promotions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Employee Management > Manpower Allocations | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Employee Management > Training and Seminars | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Leave Management > Leave Adjustments | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Leave Management > Leave Balance Entry | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Leave Management > Leave Earning Entry | TRANSACTION | VNEPXS | yes | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Leave Management > Leave Entitlements | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Leave Management > Leave Forfeit Schedules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Leave Management > Leave Forfeits | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Leave Management > Leave Rates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Leave Management > Leave Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Accident Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Blood Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Disease Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Exam Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Hazard Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Medicines | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Patient Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Risk Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Medical > Vaccines | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Health Declaration > Symptoms | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Health Declaration > Questionnaires | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Performance Evaluation > Performance Evaluation Templates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Performance Evaluation > Performance Evaluations | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Utilities > Personnel Action Notice | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Utilities > Surveys | TRANSACTION | VNEXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Human Resource Management > Utilities > Employee Onboardings | MASTER | VE |  | Partial CRUD (Edit only) |
| Human Resource Management > Utilities > Announcements | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Utilities > Approvers | MASTER | VEP |  | Partial CRUD (Edit only) |
| Human Resource Management > Utilities > Coaching Logs | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Utilities > Company ID Printing | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Human Resource Management > Utilities > Employee Bank Accounts | REPORT | VP |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Utilities > Employee ID Pictures | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Human Resource Management > Utilities > Employee Pay Items | REPORT | VP |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Utilities > Employee Requests | REPORT | VP |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Utilities > Employee Company Transfer | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Utilities > Scheduled Employee Master Files | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Human Resource Management > Reports > HR > Employee Profile Report > Bio Data | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Employee Profile Report > Employee Information | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Employee Transfer and Promotion Report > Transfers | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Employee Transfer and Promotion Report > Promotions | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Employment Accountability History Report > Last Checked Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Government IDs Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Manpower Budget Headcount Report > Per Department | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Service Awardee Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Survey Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Survey Report > Details | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Survey Report > Chart | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Training Attendance Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Training Report > Planned vs Actual | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > HR > Training Report > YTD Summary Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > Master List > Employee Non Regular Master List Report > Corp | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > Master List > Masterlist of Regular Employee Report > Corp | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > Health Declaration Report > Questionnaires List | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > Health Declaration Report > Detailed | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Reports > Health Declaration Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Human Resource Management > Filing and Approval > CCTV Requests | TRANSACTION | VNEPXA |  | Document - create draft > search > edit > verify (NO post/approve/void) |

## Time Management (VIEW 1, MASTER 39, LOAD 3, TRANSACTION 5, REPORT 36)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Time Management > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Time Management > Master Files > Attendance Settings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Day Type Approvals | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Rest Day Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Holidays | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Holiday Templates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Shift Schedules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Shift Schedule Cycles | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Shift Rotations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Weekly Shift Schedules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Work Suspensions | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Convert to Leave Templates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Projects | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Job Orders | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Activities | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Overtime Filing Reasons | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Time Log Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Time Log Filing Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Master Files > Time Sheet Custom Formulas | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Time Log Entries > Raw Time Logs | MASTER | VNEPD |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Time Log Entries > Daily Time Records | MASTER | VE |  | Partial CRUD (Edit only) |
| Time Management > Time Log Entries > Unrecognized Time Logs | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Time Management > Time Log Entries > Deleted Time Logs | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Time Management > Filing and Approval > Multi Shift Schedule | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Time Allocation | MASTER | VE | yes | Partial CRUD (Edit only) |
| Time Management > Filing and Approval > Time Correction | MASTER | VNEPX | yes | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Time Logs | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Change Shifts | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Change Day Types | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Change Shift Cycles | MASTER | VNEPX | yes | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Work From Home | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Official Business | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Half days | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Leaves | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Overtime | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > Undertime | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Filing and Approval > PTO Filing | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Time Summary > Time Summary | TRANSACTION | VNEPS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Time Management > Time Summary > Time Summary Per Day | MASTER | VEP |  | Partial CRUD (Edit only) |
| Time Management > Time Sheet > Process Time Sheet | REPORT | VPD |  | Report - open & verify it loads, no data entry |
| Time Management > Time Sheet > Time Sheet Variance | REPORT | VPD |  | Report - open & verify it loads, no data entry |
| Time Management > Time Sheet > Rest Day Summary | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Time Management > Time Sheet > Shift Schedule Summary | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Time Management > Time Sheet > Time Sheet Per Project | LOAD | V | yes | No New/Edit rights in DB - load & verify only |
| Time Management > Utilities > Time Sheet Acknowledgement Reminder | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Utilities > Approval Delegations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Utilities > Scheduled Lock Filings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Utilities > Scheduled Lock Approvals | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Time Management > Utilities > Work From Home Hybrid Setup | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Time Management > Utilities > Work From Home Schedules | TRANSACTION | VEPS |  | Document without New - load only |
| Time Management > Reports > Filing Report > Multi Shift Schedule Report | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Time Log Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Change Shift Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Change Day Type Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Change Shift Cycle Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Official Business Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Half Day Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Leave Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Overtime Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Filing Report > Undertime Filing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Time Log Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Change Shift Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Change Day Type Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Work From Home Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Official Business Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Half Day Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Leave Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Overtime Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Approval History Report > Undertime Approval History Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Sheet Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Sheet Report > Details | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Sheet Report > Per Hour Types | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Sheet Exception Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Sheet Exception Report > Detailed | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Time Correction Report | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Time Management > Reports > Tardiness Report > Spreadsheet Tardiness | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Tardiness Report > Spreadsheet Actual Tardy | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Tardiness Report > Tardiness Summary Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Overtime Report > Per Date | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Overtime Report > Overtime Summary Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Undertime Report > Per Date | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Undertime Report > Undertime Summary Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Official Business Report > Per Date | REPORT |  |  | Report - open & verify it loads, no data entry |
| Time Management > Reports > Summary Report of Attendance | REPORT |  | yes | Report - open & verify it loads, no data entry |

## Payroll (VIEW 1, MASTER 51, LOAD 6, TRANSACTION 18, REPORT 63)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Payroll > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Payroll > Master Files > Earnings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Allowances | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Chart of Accounts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Deductions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Denominations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Reimbursement Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Holiday Options | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Leave Pay Items | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Minimum Wage Tax Options | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Nth Month Pay Rules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Payroll Factors | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Pay Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Payroll Periods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Pay Cycles | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Pay Item Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Pay Item Schedules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Payroll Pay Items | MASTER | VE |  | Partial CRUD (Edit only) |
| Payroll > Master Files > Payroll Rates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Payroll Schedules | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Tax Computation Option Override | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Time Units | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Master Files > Payroll Reports | LOAD |  | yes | No New/Edit rights in DB - load & verify only |
| Payroll > Government Tables > SSS | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > PhilHealth | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Pag IBIG | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Revenue District Offices | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Residence Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Sectors | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Tax Exemptions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Tax Codes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > De Minimis Benefits | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Pay Tax Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Withholding Tax Table | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Government Tables > Annual Income Tax Table | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Transactions > Payroll Entries | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Payroll Adjustments | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Time Adjustments | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Loan Adjustments | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Leave Conversions | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Reimbursements | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Leave Encashments | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Payroll Variance | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Retro Pay | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Transactions > Year to Date Amounts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Transactions > Previous Employer | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Transactions > Email Payslips | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Payroll > Transactions > Email BIR 2316 | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Payroll > Filing and Approval > Reimbursement Filing | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Filing and Approval > Loan Filing | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Filing and Approval > Leave Encashment Filing | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Loan Management > Loan Entries | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Loan Management > Loan Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Loan Management > PAG IBIG Type of Payments | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Banking > Payroll Banks | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Banking > Payroll Bank Detail Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Banking > Payroll Bank Account Types | REPORT | VP |  | Report - open & verify it loads, no data entry |
| Payroll > Banking > Payroll Bank Accounts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > SSS > Application > SSS Sickness Benefit Reimbursement | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > SSS > Application > SSS Form B-304 | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > SSS > Payments > SSS Contributions Payment Form | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > SSS > Official Receipt > Contributions > SSS Monthly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > SSS > Official Receipt > Contributions > SSS Quarterly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > SSS > Official Receipt > SSS Loan OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Philhealth > Official Receipt > Contributions > Philhealth Monthly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Pag-IBIG > Official Receipt > Contributions > Pag IBIG Monthly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Pag-IBIG > Official Receipt > Pag IBIG Loan OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > BIR > Remittance > Monthly > BIR 1601 C | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > BIR > Remittance > Monthly > BIR 1601 E | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > BIR > Remittance > Monthly > BIR 1601 F | MASTER | VNEP | yes | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > BIR > Remittance > Monthly > BIR 1603 | LOAD |  | yes | No New/Edit rights in DB - load & verify only |
| Payroll > BIR > Remittance > Monthly > Annual Information Return | LOAD |  | yes | No New/Edit rights in DB - load & verify only |
| Payroll > BIR > Remittance > Annual > Annual Information Return 1700 | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Payroll > BIR > Official Receipt > Contributions > BIR Monthly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > BIR > Official Receipt > Contributions > BIR Quarterly OR | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Payroll > Utilities > Pay Item Mapping | MASTER | VE |  | Partial CRUD (Edit only) |
| Payroll > Utilities > Client Payroll Register | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Payroll > Reports > Periodic > Daily Worked Report > Periodic | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Daily Worked Report > Date Range | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Payroll Register > Per Pay Tax Type | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > CBC Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > BDO Template | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > Spreadsheet 2 | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > BPI Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > BPI Spreadsheet 2 | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > LBP Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > DBP Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > AUB Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > Transfer Request Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Bank Transfer > Payroll File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Periodic > Payroll Variance Report > Net Pay Per Employee | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Contribution Report > BPI File Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Contribution Report > MOD PAG-IBIG 2 (MP2) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Contribution Report > PAG-IBIG Upload File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Loan Payment Report > HUB | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Loan Payment Report > Loan Payment | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PAG IBIG Loan Payment Report > PAG-IBIG Loan File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > MPF | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > R3 File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > EPF File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > MCL File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > MCL + Medicare File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Contribution Report > Contribution File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Loan Payment Report > Loan Detailed (LMS) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Loan Payment Report > Loan File (LMS) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Loan Payment Report > Loan File (LCL) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Loan Payment Report > Billing File (LCL) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > SSS Loan Payment Report > Repayment File (LCL) | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PhilHealth Contribution Report > Philhealth  Diff | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > PhilHealth Contribution Report > EPRS | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > Statutory Deduction Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > Statutory Deduction Report > Per Employee | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > Monthly Payroll Register > Per Pay Tax Type | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > Monthly Payroll Register > Monthly Remittance | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > BIR 1601 C Report > Per Employee and Field | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > BIR 1601 C Report > Per Period | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Monthly > Payroll Employer Contribution > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Pay Tax Type Exception Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Annualization Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Monthly Pay Item Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Tardiness Report Per Period > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Undertime Report Per Period > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Absences Report Per Period > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > BIR 2316 Report > BIR 2316 Employee Acknowledgement | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 5 (Final Tax) | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 6 (Fringe Benefit) | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.1 (Terminated Employees) | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.2 (Tax Exempt) | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.1 Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.2 Spreadsheet | REPORT |  | yes | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.3 Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.4 Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 7.5 Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 1 (2021 Non - MWE) Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist Report > Schedule 1 (2021 MWE) Spreadsheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Alphalist File Report > Data File | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Yearly Payroll Register > Per Pay Tax Type | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Yearly Payroll Register > Per Pay Tax Type Per Month | REPORT |  |  | Report - open & verify it loads, no data entry |
| Payroll > Reports > Quarterly and Yearly > Yearly Payroll Register > Excel File | REPORT |  |  | Report - open & verify it loads, no data entry |

## Employee Self Service (LOAD 14, TRANSACTION 27, MASTER 18, REPORT 6)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Employee Self Service > Home > Daily Time Record | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Home > Tardiness Graph | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Home > Overtime Graph | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Home > Recent Activities | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Subordinates > Ess Summary | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Time Sheet | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Daily Time Record | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Leave Balance | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Overtime | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Leaves | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Change Shifts | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Change Day Types | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Official Business | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Time Logs | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Half Days | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > Ess Subordinates Approve Undertime | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Subordinates > ESS Time Sheet Report > Summary | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Subordinates > ESS Time Sheet Report > Detailed | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Time Allocation | TRANSACTION | VNEXA | yes | Document - create draft > search > edit > verify (NO post/approve/void) |
| Employee Self Service > Time Correction | MASTER | VNE | yes | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > My Account > My Profile | LOAD | V | yes | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > My Time Sheet | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > My Daily Time Records | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > My Loan Ledger | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > My Leave Ledger | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > My Payslip | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > Performance Evaluation | MASTER | VE |  | Partial CRUD (Edit only) |
| Employee Self Service > My Account > On Boarding | MASTER | VE |  | Partial CRUD (Edit only) |
| Employee Self Service > My Account > FAQs | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > My Account > Accountability Scanner | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Employee Self Service > Filing > PTO Filing | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Leave Encashment Filing | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Loan Filing | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Time Logs | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Change Shifts | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Change Day Types | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Official Business | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Half days | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Leaves | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Overtime | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Undertime | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Reimbursements | MASTER | VNEX | yes | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Time Adjustments | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > Work From Home | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Filing > My Requests | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Employee Self Service > Approval > Approve Leave Encashment Filing | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Time Allocation | TRANSACTION | VA | yes | Document without New - load only |
| Employee Self Service > Approval > Approve Time Correction | TRANSACTION | VA | yes | Document without New - load only |
| Employee Self Service > Approval > Approve Time Logs | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Change Shifts | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Change Day Types | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Official Business | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Half days | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Leaves | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Overtime | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Undertime | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Reimbursements | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Time Adjustments | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Approval > Approve Work From Home | TRANSACTION | VEA |  | Document without New - load only |
| Employee Self Service > Reports > Personnel Action Notice Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Employee Self Service > Reports > Daily Time Records Report | REPORT | V |  | Report - open & verify it loads, no data entry |
| Employee Self Service > Reports > Certificate of Employment Report | REPORT | V |  | Report - open & verify it loads, no data entry |
| Employee Self Service > Reports > SSS Contribution Report | REPORT | V |  | Report - open & verify it loads, no data entry |
| Employee Self Service > Reports > BIR 2316 Report | REPORT | V |  | Report - open & verify it loads, no data entry |
| Employee Self Service > Reports > Pending Approval Report | REPORT | V |  | Report - open & verify it loads, no data entry |

## Bundy ()

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |

## eBIR ()

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |

## Settings (MASTER 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Settings > Charts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |

## Wizard ()

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |

## Data Migration (LOAD 180)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Data Migration > Administration > Barangays | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Municipalities | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Cities | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Provinces | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Regions | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Areas | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Countries | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Document Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Contact Number Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Series | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Series Formats | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Shipping Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Couriers | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Forwarders | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Delivery Modes | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Administration > Signatory Setup | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Fiscal Years | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Periods | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Account Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Currencies | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Collection Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Collections | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Customer Direct Deposits | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Forex | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bill Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bills Payment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bills Payment Modes | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bill Cycles | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Expense Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Expense Sub Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Invoice Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Tax Settings | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Journal Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Journal Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Subsidiary Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Sub Account Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Profit Centers | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Sub Accounts | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Account Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Chart of Accounts | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bank Adjustment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bill Adjustment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Invoice Adjustment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Cost Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Sales Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Petty Cash Advances Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Petty Cash Liquidation Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Payment Terms | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Payment Methods | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Tax Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Invoices | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bills | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Journal Entries | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Banks | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bank Deposit Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Accounting > Bank Deposit Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employees | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Spouse | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Children | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Parents | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Emergency Contacts | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Relatives | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee IDs and Licences | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Salaries | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Pay Items | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee Bank Accounts | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Academic Levels | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Awards | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Citizenship | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Civil Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Clearance Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Competence Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Contact Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Departments | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Educational Levels | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employee ID Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Employment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Ethnicities | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Equipment Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Examinations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Genders | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Job Grades | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Offense Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Payout Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Positions | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Relationships | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Religions | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Roles | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Salary Rate Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Salutations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Schools | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Signatory Designations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Skill Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Teams | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Work Locations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Courses | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Training Courses | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Vaccines | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Memo Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Medicines | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Accident Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Disease Typea | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Hazard Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Risk Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Human Resource Management > Leave Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Attendance Settings | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Day Type Approvals | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Holidays | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Raw Time Logs | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Projects | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Time Management > Job Orders | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Reimbursement Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Minimum Wage Tax Options | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Pay Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Payroll Periods | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Pay Item Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Time Units | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Regional District Offices | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Residence Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Sectors | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Tax Exemptions | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Tax Codes | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > De Minimis Benefits | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Pay Tax Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Withholding Tax Table | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Annual Income Tax Table | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Payroll > Loan Entries | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customers | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Credit Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Branch Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Sub Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Status | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Customer Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Customer Relation Management > Types of Ownership | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Items | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Items with Dynamic Specs | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Brands | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Packaging | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Sub Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Manufacturers | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Price Levels | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Purchase Price List | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > SKU Code Per Customer Group | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Selling Price List | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Purchase vs Selling Price List | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Agent Commission Rates | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Assembler Commission | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Promos | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Units of Dimension | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Units of Measure | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Units of Weight | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Materials | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Item Management > Item Alternatives | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Forwarder Charges | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Supplier Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Supplier Sub Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Supplier Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Incoterms Groups | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Incoterms | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Shipment Ports | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Cargo Types | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Suppliers | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Tariff Categories | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Tariff Rates | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Purchase Orders | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Purchasing > Receiving Reports | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Sales > Sales Orders | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Sales > Sales Advice | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Inventory > Beginning Balance | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Inventory > Inventory Adjustments | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Accommodations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Airlines | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Itineraries | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Terms and Conditions | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Tourist Destinations | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Data Migration > Travel Management > Travellers | LOAD |  |  | No New/Edit rights in DB - load & verify only |

## POS (TRANSACTION 1, LOAD 1, MASTER 1, REPORT 7)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| POS > POS Order | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| POS > Ordering Approval | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| POS > Point of Sale | MASTER | VN |  | Partial CRUD (New only) |
| POS > POS Transaction List | REPORT | VPX |  | Report - open & verify it loads, no data entry |
| POS > Reports > POS Order Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| POS > Reports > POS Collection Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| POS > Reports > Daily POS Collection Report > Default | REPORT |  |  | Report - open & verify it loads, no data entry |
| POS > Reports > Daily POS Collection Report > Table View | REPORT |  |  | Report - open & verify it loads, no data entry |
| POS > Reports > Daily POS Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| POS > Reports > Daily POS Inventory Report | REPORT |  |  | Report - open & verify it loads, no data entry |

## Accounting (VIEW 1, MASTER 44, TRANSACTION 26, LOAD 10, PROCESS 1, REPORT 83)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Accounting > Dashboard > Inquiry | VIEW |  |  | Audit trail / dashboard - load only |
| Accounting > Accounting Periods > Fiscal Years | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Accounting Periods > Periods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Accounting Periods > Closing Entries | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Account Mappings > Account Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Sub Account Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Agent Commission Types | MASTER | VE |  | Partial CRUD (Edit only) |
| Accounting > Account Mappings > Profit Centers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Sub Accounts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Account Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Chart of Accounts | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Bank Adjustment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Bill Adjustment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Invoice Adjustment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Cost Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Sales Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Payable Assignments | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Receivable Assignments | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Petty Cash Replenishment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Petty Cash Advances Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Account Mappings > Petty Cash Liquidation Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Currencies | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Collection Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Custom Charges | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Forex | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Bill Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Bills Payment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Bills Payment Modes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Bill Cycles | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Expense Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Expense Sub Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Expenses | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Invoice Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Payment Terms | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Payment Methods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Tax Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Tax Settings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Journal Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Journal Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Master Files > Subsidiary Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Banking > Banks | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Bank Detail Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Banking > Bank Account Types | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Bank Accounts | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Bank Deposit Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Banking > Bank Deposit Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Banking > Bank Deposits | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Bank Adjustments | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Check Management | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Banking > Check Clearing | TRANSACTION | VEPXSA |  | Document without New - load only |
| Accounting > Banking > Check Pullout | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Banking > Bank Reconciliation | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Payable > Bills | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Payable > Bills Payments | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Payable > Request for Payments | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Payable > Supplier Debit Notes | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Payable > TPC | MASTER | VNEX |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Accounts Payable > Agent Commissions | MASTER | VEX |  | Partial CRUD (Edit only) |
| Accounting > Accounts Payable > Process Agent Commissions | PROCESS | VNEXS |  | Batch/destructive process - load only (never auto-executed) |
| Accounting > Accounts Payable > AP Aging | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Payable > AP Aging Detail | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Payable > Check Releasing | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Receivable > Utilities > Wtax Collections | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Receivable > Invoices | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Receivable > Collections | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Receivable > Customer Credit Notes | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Accounts Receivable > AR Aging | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Receivable > AR Aging Detail | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Receivable > Sales Per Branch | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Accounting > Accounts Receivable > Customer Direct Deposits | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Petty Cash > Replenishments | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Petty Cash > Advances | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Petty Cash > Liquidations | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Budgets | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Accounting > Journal Entries > BIR > Input Vat Purchase | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Accounting > Journal Entries > COG > Cost of Goods | TRANSACTION | VNS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > Beginning Balance | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > General Journal | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > Cash Disbursement Journal | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > Cash Receipt Journal | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > Purchase Journal | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Journal Entries > Sales Journal | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Accounting > Reports > Accounting Reports > Trial Balance Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > General Ledger Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Branch General Ledger Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Subsidiary Ledger Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Branch Subsidiary Ledger Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Subsidiary Report by Account | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Balance Sheet Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Income Statement Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Statement of Cashflow | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Income Statement Monthly Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Books Of Account Report > Standard | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Books Of Account Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounting Reports > Journal Discrepancy Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Report > Outstanding Bills | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Report > Bills Printout | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Report > TPC Printout | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Payment Report > Check Voucher | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Payment Report > Check Voucher TPC | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Payment Report > TPC Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Bills Payment Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > TPC vs SO Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Agent Commission Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Voucher Listing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Check Voucher Listing Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > Check Voucher Listing Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > AP Aging Report > Detail By Buyer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > AP Aging Report > Summary By Buyer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > AP Aging Report > Detail By Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > AP Aging Report > Summary By Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Payable > PDC Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > AR Aging Report > Detail By Agent | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > AR Aging Report > Summary By Agent | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > AR Aging Report > Detail By Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > AR Aging Report > Summary By Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > Statement of Account | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Accounts Receivable > Summary of Receivable Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Petty Cash Reports > Replenishment Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Petty Cash Reports > Advances Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Petty Cash Reports > Cash Denomination Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Banking > Bank Deposit Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Banking > Cheque Status Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2306 | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2307 | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2307 Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2306 Uncollected | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2307 Uncollected | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2307 Details | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > BIR Form > 2307 Details Uncollected | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > Creditable Withholding Tax | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > Input VAT Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > Withholding Tax at Source | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > BIR Report > Output VAT Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Collection > Daily Collection Report > Default | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Collection > Daily Collection Report > Table View | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Collection > Collection Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Cost of Goods Sold Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Disbursement Summary Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Daily Sales Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Comparison Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Month > Branch | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Month > Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Branch > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Branch > External | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Annum | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Agent Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Agent Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Customer Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Customer Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Item Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Item Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Item Report > Per Brand | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Per Item Report > Per Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Agent > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Agent > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Customer > Per Agent | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Per Customer > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Ranking > Summary Per Agent Annual | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Ranking > Summary Per Agent Per Branch | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Ranking > Summary Per Agent YTD | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Sales Report Trans Type | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Summary of Bad Orders | REPORT |  |  | Report - open & verify it loads, no data entry |
| Accounting > Reports > Sales Report > Summary of Bad Order Detailed | REPORT |  |  | Report - open & verify it loads, no data entry |

## Customer Relation Management (VIEW 1, MASTER 19, REPORT 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Customer Relation Management > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Customer Relation Management > Master Files > Customer Alternate Codes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Credit Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Branch Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Sub Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Status | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Customer Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Nature of Businesses | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Project Monitoring | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Project Monitoring Templates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Master Files > Types of Ownership | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Customer Management > Customer Contacts | MASTER | VE |  | Partial CRUD (Edit only) |
| Customer Relation Management > Customer Management > Leads | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Customer Management > Customers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Customer Management > Customer Credentials | MASTER | VE |  | Partial CRUD (Edit only) |
| Customer Relation Management > Server Management > Server Providers | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Server Management > Operating Systems | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Server Management > Servers | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Customer Relation Management > Server Management > Services | REPORT | VP |  | Report - open & verify it loads, no data entry |

## Item Management (MASTER 14, LOAD 2)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Item Management > Items | MASTER | VNEPD |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Equipment Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Item Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Item Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Item Packaging | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Item Sub Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Brands | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Manufacturers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Units of Measure | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Units of Dimension | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Units of Weight | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Price Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Specification Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Item Management > Purchase Price List | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Item Management > Selling Price List | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Item Management > Promos | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |

## Purchasing (MASTER 14, LOAD 2, TRANSACTION 8, REPORT 13)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Purchasing > Master Files > Suppliers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Forwarder Charges | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Supplier Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Supplier Sub Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Supplier Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Incoterms Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Incoterms | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Purchase Order Types | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Purchasing > Master Files > Shipment Ports | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Shipment Entry Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Shipping Modes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Cargo Containers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Cargo Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Tariff Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Master Files > Tariff Rates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Purchasing > Purchase Requests | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Purchase Orders | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Foreign Purchase Orders | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Shipment Entries | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Shipment Discrepancy | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Purchasing > Receiving Reports | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Foreign Receiving Reports | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Landed Cost | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Goods Returns | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Purchasing > Reports > Purchase Order Listing Report > Summary | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Detailed | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Details Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Details Per Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Summary Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Summary Per Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Receiving Details Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > Receiving Details Per Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > SO Details Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order Listing Report > SO Details Per Supplier | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Order with Acknowledgement Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Advance PO Listing Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Purchasing > Reports > Purchase Price History | REPORT |  |  | Report - open & verify it loads, no data entry |

## Sales (MASTER 2, LOAD 1, TRANSACTION 8, REPORT 6)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Sales > Master Files > Agents | MASTER | VE |  | Partial CRUD (Edit only) |
| Sales > Master Files > Agent Commission Setup | LOAD |  |  | No New/Edit rights in DB - load & verify only |
| Sales > Master Files > Sales Return Types | MASTER | VNE |  | Master/setup list - full Create > Search > Edit > Verify |
| Sales > Sales Quotations | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Sales Orders | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Delivery Receipts | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Sales Advice | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Sales Returns | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Stock Reservations | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Sales Pricing Approvals | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Commissions | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Sales > Reports > Sales Order Listing Report > Details Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Sales > Reports > Sales Order Listing Report > Details Per Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Sales > Reports > Sales Order Listing Report > Summary Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Sales > Reports > Sales Order Listing Report > Summary Per Customer | REPORT |  |  | Report - open & verify it loads, no data entry |
| Sales > Reports > Sales Order Listing Report > PO Details Per Series | REPORT |  |  | Report - open & verify it loads, no data entry |
| Sales > Reports > Sales Order Listing Report > PO Details Per Customer | REPORT |  |  | Report - open & verify it loads, no data entry |

## Production (MASTER 4, TRANSACTION 6)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Production > Master Files > Labor Factors | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Production > Master Files > Overhead Factors | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Production > Master Files > Work Order Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Production > Master Files > Work Order Applications | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Production > Work Order Requests | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Production > Work Orders | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Production > Issue Materials | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Production > Assembly | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Production > Quality Controls | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Production > Finish Work Orders | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |

## Service (MASTER 9, TRANSACTION 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Service > Master Files > Job Request Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Job Order Requests | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Job Orders | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Service Pullout | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Techinal Assignments | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Service Estimates | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Issue Materials | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Service > Service Deliveries | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Returned Material Authorizations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Service > Billings | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |

## Inventory (VIEW 2, MASTER 6, TRANSACTION 13, PROCESS 1, REPORT 40)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Inventory > Dashboard > Inquiry | VIEW |  |  | Audit trail / dashboard - load only |
| Inventory > Dashboard > Approvals | VIEW |  |  | Audit trail / dashboard - load only |
| Inventory > Master Files > Branch Zones | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Master Files > Inventory Locations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Master Files > Item Expiration Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Master Files > Bin Locations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Master Files > Planning Methods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Master Files > Valuation Methods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Inventory > Beginning Balances | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Cycle Count | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Physical Count | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Allocation Count | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Inventory Adjustments | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Item Disbursements | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Stock Requests | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Stock Transfers | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Stock Receiving | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Pick Lists | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Put away | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Relocate Stocks | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Inventory Scrap | TRANSACTION | VNEPXSA |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Inventory > Reset Inventory | PROCESS | VNEPXSA |  | Batch/destructive process - load only (never auto-executed) |
| Inventory > Reports > Inventory Balance > Inventory Balance Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Inventory Balance Report > Detail Conso | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Inventory Balance Report > Stock On Hand | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Inventory Balance Per Bin Report > By Item | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Inventory Balance Per Bin Report > By Bin Location | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Negative Inventory Balance Report > Detail | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Balance > Negative Inventory Balance Report > Conso | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > List of Stocks > List of Allocated Stocks Per Transaction Detailed | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Daily Inventory POS Report | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Daily Inventory Collection Report > Default | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Daily Inventory Collection Report > Table View | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Beginning Balance Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Beginning Balance Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Cycle Count Sheet > Sheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Cycle Count Sheet > Expiration | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Cycle Count Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Cycle Count Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Cycle Count Report > Discrepancy | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Physical Count Sheet > Sheet | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Physical Count Sheet > Expiration | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Physical Count Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Physical Count Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Physical Count Report > Discrepancy | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Adjustment Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Inventory Adjustment Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Request Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Request Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Transfer Report > Discrepancy | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Transfer Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Transfer Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Receiving Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Stock Receiving Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Pick List Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Pick List Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Put Away Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Put Away Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Relocate Stock Report > Listing | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Relocate Stock Report > Transaction | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Item Expiration Report > Near Expiry Report > Per Branch | REPORT |  |  | Report - open & verify it loads, no data entry |
| Inventory > Reports > Item Expiration Report > Near Expiry Report > Per Inventory Location | REPORT |  |  | Report - open & verify it loads, no data entry |

## Fixed Asset Management (VIEW 1, TRANSACTION 3, MASTER 7, LOAD 2, REPORT 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Fixed Asset Management > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Fixed Asset Management > Assets | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Fixed Asset Management > Consumable Issuance | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Fixed Asset Management > Master Files > Asset Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Asset Sub Categories | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Asset Groups | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Asset Depreciation Methods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Asset Acquisition Methods | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Asset Acquisition Reasons | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Master Files > Insurance Types | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Fixed Asset Management > Transactions > Asset Depreciations | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Fixed Asset Management > Transactions > Asset Transfers | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Fixed Asset Management > Transactions > Asset Disposals | LOAD | V |  | No New/Edit rights in DB - load & verify only |
| Fixed Asset Management > Reports > Asset Report | REPORT |  |  | Report - open & verify it loads, no data entry |

## Logistics (MASTER 1, TRANSACTION 2, LOAD 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Logistics > Master Files > Delivery Routes | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Logistics > Route Management | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Logistics > Trip Ticket | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Logistics > Ticket Confirmation | LOAD |  |  | No New/Edit rights in DB - load & verify only |

## Travel Management (VIEW 1, MASTER 9, TRANSACTION 2)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Travel Management > Dashboard > Inquiry | VIEW |  |  | Audit trail / dashboard - load only |
| Travel Management > Master Files > Accommodations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Airlines | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Airports | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Itineraries | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Packages | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Add Ons | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Terms and Conditions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Tourist Destinations | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Master Files > Travellers | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Travel Management > Booking Confirmations | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |
| Travel Management > Booking Request | TRANSACTION | VNEPXS |  | Document - create draft > search > edit > verify (NO post/approve/void) |

## Ticket (VIEW 1, MASTER 4, REPORT 1)

| Screen | Action | Rights | Orig. inactive | Reason |
| :-- | :-- | :-- | :-: | :-- |
| Ticket > Dashboard | VIEW |  |  | Audit trail / dashboard - load only |
| Ticket > Tickets | MASTER | VNEPX |  | Master/setup list - full Create > Search > Edit > Verify |
| Ticket > Priority Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Ticket > Difficulty Levels | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Ticket > Build Versions | MASTER | VNEP |  | Master/setup list - full Create > Search > Edit > Verify |
| Ticket > Reports > Ticket Release Notes Report > Release Note Format | REPORT |  |  | Report - open & verify it loads, no data entry |
