# NBS HRIS / Payroll System Discovery Map (Client: PENBROTHERS)

> Generated directly from Apache configuration (`apache2.4/conf/httpd.conf`, `apache2.4/conf/extra/httpd-vhosts.conf`, `apache2.4/conf/sites-enabled/ess2.conf`, `reconfig_ess2.js`) and application source (`www/applications/erp`, `www/applications/packages/common/src/view/modules`, `www/applications/customs/penbrothers`, `www/server/Router.php`, `www/schema/module_master_list/module_master_list.csv`).

---

## 1. Discovered Staging URL & Port Structure

From `reconfig_ess2.js`, `apache2.4/conf/httpd.conf`, and `apache2.4/conf/extra/httpd-vhosts.conf`:

| Service | Port Formula (`CLIENT_NUM = n + 100`) | Example (Northeast local) | DocumentRoot / Entry Route |
| :--- | :--- | :--- | :--- |
| **ERP / HRIS Frontend (Apache + PHP)** | `<CLIENT_NUM>2<is_prod>` | `10521` | `www/applications/` → `/` redirects via `<meta refresh>` to **`/erp/`** |
| **ESS2 Frontend (Angular / Flutter Web)** | `<CLIENT_NUM>3<is_prod>` | `10531` | `www/ess2/dist/` → `/#/` |
| **ESS2 Backend (Node.js API)** | `<CLIENT_NUM>4<is_prod>` | `10541` | `http(s)://<IP>:<PORT>/` |
| **MySQL 8.0 Database** | `<CLIENT_NUM>1<is_prod>` | `10511` | `localhost` / staging DB host |

### Application Endpoints (ERP / HRIS)
- **Root Entry:** `BASE_URL/` → auto-redirects to `BASE_URL/erp/`
- **Main SPA Shell:** `BASE_URL/erp/` (Sencha ExtJS Desktop application; `erp.Application` → `merp.view.login.LoginForm` → `view.Desktop`)
- **Backend API Router:** `BASE_URL/erp/route.php` (routes `Module`, `SubModule`, `option`, `action` via `server/Router.php` → `server/modules/<module>/<submodule>.php`)
- **Custom Module Loader (PENBROTHERS):** `BASE_URL/erp/loadCustom.php?client=penbrothers&module=<module>&submodule=<submodule>`
- **Legacy ESS / Bundy (if enabled):** `BASE_URL/ess/`, `BASE_URL/bundy/`

> **Note:** Because the ERP/HRIS frontend is a Sencha ExtJS Desktop SPA, modules do not use traditional page URLs—they open as ExtJS Desktop windows (`#<module>-win`) and center tab panels (`#<submodule>`) navigated via Desktop/Start shortcuts and each module's left `TreeNavigation` (`#<module>-navigation`).

---

## 2. Discovered System Modules & Sub-Modules

### A. Human Resource Management (`human_resource_management-win`)
- **Master Files**
  - `Employees` (`employees`)
  - `Departments` (`departments`)
  - `Department Groups` (`department_groups`)
  - `Divisions` (`divisions`)
  - `Sections` (`sections`)
  - `Positions` (`positions`)
  - `Job Grades` (`job_grades`) / `Job Groups` (`job_groups`) / `Job Levels` (`job_levels`)
  - `Salary Grades` (`salary_grades`) / `Salary Increase Types` (`salary_increase_types`) / `Salary Rate Types` (`salary_rate_types`)
  - `Employment Types` (`employment_types`) / `Employment Status` (`employment_status`)
  - `Employee Groups` (`employee_groups`) / `Employee ID Types` (`employee_id_types`)
  - `Work Locations` (`work_locations`) / `Cost Centers` (`cost_centers`) / `Clients` (`clients`) / `Categories` (`categories`)
  - `Teams` (`teams`) / `Roles` (`roles`) / `Unions` (`unions`)
  - `Academic Levels` (`academic_levels`) / `Educational Levels` (`educational_levels`) / `Courses` (`courses`) / `Schools` (`schools`)
  - `Genders` (`genders`) / `Civil Status` (`civil_status`) / `Citizenships` (`citizenships`) / `Nationalities` (`nationalities`) / `Religions` (`religions`) / `Ethnicities` (`ethnicities`) / `Salutations` (`salutations`)
  - `Relationships` (`relationships`) / `Contact Types` (`contact_types`) / `Bank Allocation Types` (`bank_allocation_types`) / `Payout Types` (`payout_types`)
  - `Awards` (`awards`) / `Offense Types` (`offense_types`) / `Memo Types` (`memo_types`) / `Separation Types` (`separation_types`) / `Clearance Status` (`clearance_status`) / `Signatory Types` (`signatory_types`)
  - `Training Classifications`, `Training Courses`, `Training Locations`, `Training Status`, `Training Types`, `Type of Conducts`, `On Boardings`, `Additional Fields`, `Time Source`, `Equipment Types`, `Examinations`, `Skill Types`, `Competence Levels`, `Performance Appraisal Setup`
- **Employee Management**
  - `Employee Transfer and Promotions` (`employee_transfer_and_promotions`)
  - `Manpower Allocations` (`manpower_allocations`)
  - `Training and Seminars` (`training_and_seminars`)
- **Leave Management**
  - `Leave Types` (`leave_types`)
  - `Leave Entitlements` (`leave_entitlements`)
  - `Leave Rates` (`leave_rates`)
  - `Leave Balance Entry` (`leave_balance_entry`)
  - `Leave Earning Entry` (`leave_earning_entry`)
  - `Leave Adjustments` (`leave_adjustments`)
  - `Leave Forfeits` (`leave_forfeits`) / `Leave Forfeit Schedules` (`leave_forfeit_schedules`)
- **Filing and Approval:** `Asset Requests`, `CCTV Requests`
- **Performance Evaluation:** `Performance Evaluations`, `Performance Evaluation Templates`
- **Medical & Health Declaration:** `Accident Types`, `Blood Types`, `Disease Types`, `Exam Types`, `Hazard Types`, `Medicines`, `Patient Types`, `Vaccines`, `Questionnaires`, `Symptoms`
- **Utilities:** `Announcements`, `Approvers`, `Coaching Logs`, `Confidential Attachments`, `Employee Bank Accounts`, `Employee Company Transfer`, `Employee Documents`, `Employee ID Pictures`, `Employee Onboardings`, `Employee Pay Items`, `Employee Requests`, `Employee Signatures`, `Scheduled Employee Master Files`, `Surveys`
- **Reports (including PENBROTHERS custom):** `Certificate Report` → `Certificate of Employment` (With Compensation No Signature, General COE without compensation and with signature, General COE with compensation and signature), `SSS Contribution`, `Pag-IBIG Contribution`, `PhilHealth Contribution`, `SSS/Pag-IBIG Loan Payment Certificate`

---

### B. Time Management (`time_management-win`)
- **Master Files**
  - `Holidays` (`holidays`) / `Holiday Templates` (`holiday_templates`)
  - `Shift Schedules` (`shift_schedules`) / `Shift Schedule Cycles` (`shift_schedule_cycles`) / `Shift Schedule Types` (`shift_schedule_types`) / `Shift Rotations` (`shift_rotations`) / `Weekly Shift Schedules` (`weekly_shift_schedules`)
  - `Attendance Settings` (`attendance_settings`) / `Convert to Leave Templates` (`convert_to_leave_templates`)
  - `Activities` (`activities`) / `Projects` (`projects`) / `Job Orders` (`job_orders`)
  - `Day Type Approvals` (`day_type_approvals`) / `Rest Day Types` (`rest_day_types`) / `Work Suspensions` (`work_suspensions`)
  - `Overtime Filing Reasons` (`overtime_filing_reasons`) / `Time Log Filing Types` / `Time Log Sources` / `Time Log Types` / `Time Sheet Custom Formulas`
- **Time Log Entries**
  - `Raw Time Logs` (`raw_time_logs`)
  - `Daily Time Records` (`daily_time_records`)
  - `Unrecognized Time Logs` (`unrecognized_time_logs`)
  - `Deleted Time Logs` (`deleted_time_logs`)
- **Filing and Approval**
  - `Leaves` (`leaves`), `Overtime` (`overtime`), `Official Business` (`official_business`), `Change Shifts` (`change_shifts`), `Change Shift Cycles` (`change_shift_cycles`), `Change Day Types` (`change_day_types`), `Half Days` (`half_days`), `Undertime` (`undertime`), `Time Correction` (`time_correction`), `Time Logs` (`time_logs`), `Time Allocation` (`time_allocation`), `Work From Home` (`work_from_home`), `Multi Shift Schedule` (`multi_shift_schedule`)
- **Time Sheet & Time Summary**
  - `Process Time Sheet` (`process_time_sheet`), `Attendance Types`, `Rest Day Summary`, `Shift Schedule Summary`, `Time Sheet Variance`
  - `Time Summary` (`time_summary`), `Time Summary Per Day` (`time_summary_per_day`)
- **Utilities:** `Approval Delegations`, `Scheduled Lock Approvals`, `Scheduled Lock Filings`, `Time Sheet Acknowledgement Reminder`, `Work From Home Hybrid Setup`, `Work From Home Schedules`
- **Reports (including PENBROTHERS custom):** `Daily Time Records Report` (DTR per Employee), `Overtime Filing Report`

---

### C. Payroll (`payroll-win`)
- **Master Files**
  - `Pay Groups` (`pay_groups`) — **PENBROTHERS Custom Override** (adds required Company Name, Company Address, TIN, SSS No., Philhealth No., Pag-Ibig No., Logo, Signatory, and COE Setup tabs)
  - `Earnings` (`earnings`)
  - `Deductions` (`deductions`)
  - `Allowances` (`allowances`)
  - `Pay Items` (`pay_items`), `Pay Item Groups` (`pay_item_groups`), `Pay Item Schedules` (`pay_item_schedules`), `Payroll Pay Items` (`payroll_pay_items`), `Leave Pay Items` (`leave_pay_items`)
  - `Payroll Factors` (`payroll_factors`), `Payroll Rates` (`payroll_rates`), `Pay Cycles` (`pay_cycles`), `Nth Month Pay Rules` (`nth_month_pay_rules`), `Payroll Chart of Accounts` (`payroll_chart_of_accounts`), `Denominations`, `Holiday Options`, `Interest Options`, `Minimum Options`, `Alphalist Types`
- **Loan Management**
  - `Loan Types` (`loan_types`)
  - `Loan Entries` (`loan_entries`)
  - `Pag-IBIG Loan Types`, `Pag-IBIG Type of Payments`
- **Banking**
  - `Payroll Banks` (`payroll_banks`), `Payroll Bank Accounts` (`payroll_bank_accounts`), `Payroll Bank Account Types`, `Payroll Bank Detail Types`
- **Government Tables**
  - `SSS` (`sss`), `PhilHealth` (`philhealth`), `Pag-IBIG` (`pag_ibig`), `Withholding Tax Table` (`withholding_tax_table`), `Annual Income Tax Table`, `De Minimis Benefits`, `Tax Codes`, `Tax Exemptions`, `Revenue District Offices`, `Pay Tax Types`, `Residence Status`, `Sectors`
- **Transactions**
  - `Payroll Entries` (`payroll_entries`) — **PENBROTHERS Custom Override**
  - `Payroll Adjustments` (`payroll_adjustments`), `Time Adjustments` (`time_adjustments`), `Leave Conversions`, `Year-to-Date Amounts`
- **Filing and Approval:** `Leave Encashment Filing`, `Loan Filing`, `Reimbursement Filing`
- **Remittances & ORs (with PENBROTHERS Customizations):** `BIR` (1601-C, 2316, Alphalist), `SSS Monthly OR`, `SSS Loan OR`, `Pag-IBIG Monthly OR`, `Pag-IBIG Loan OR`, `PhilHealth Monthly OR`
- **Utilities:** `Client Payroll Register`, `Parallel Run Variance`, `Pay Item Mapping`
- **Reports (including PENBROTHERS custom):** `Payslip (Standard)`, `Bank Transfer (SBC SFTP)`, `Final Pay Report`, `Payroll Register`, `Monthly/Quarterly/Yearly Statutory Reports`

---

### D. Administration (`administration-win`)
- **Company & Organization:** `Company` (`company`), `Branches` (`branches`), `Branch Types` (`branch_types`), `Signatory Setup` (`signatory_setup`)
- **Security**
  - `Users` (`users`), `User Types` (`user_types`), `Groups` (`groups`), `Access Groups` (`access_groups`), `Access Levels` (`access_levels`)
  - `Account Policy`, `Password Manager`, `Security Questions`, `SMTP Setup`, `OAuth2 Setup`, `ESS Configuration`, `Database Backup Manager`, `User Device Information`
  - `Bank Transfer SFTP Setup` (`bank_transfer_sftp_setup`) — **PENBROTHERS Custom Module** (`Administration > Security > Bank Transfer SFTP Setup`)
- **Master Files:** `Addresses` (Regions, Provinces, Cities, Municipalities, Barangays, Areas, Countries), `Document Types`, `Contact Number Types`, `Series`, `Series Formats`, `Approval Status`, `Transaction Status`, `Import Text File Templates`, `Signatory Designations`, `Years`, `Days`
- **Preferences:** `General`, `Human Resource Management`, `Time Management`, `Payroll`, `Employee Self Service`, `Bundy`
- **Templates:** Birthday, Email Password, End of Contract, Forgot Password, Onboarding, Regularization, ESS Filing Notifications
- **Time Capturing Devices:** `Device Management`, `Device Models`
- **Utilities:** `Geofencing Locations`, `FAQs`, `Modules`, `Module Setups`

---

### E. Auxiliary Modules
- **Audit Trail (`audit_trail-win`):** Administration, HRM, Payroll, and Time Management Audit Trails
- **Data Migration (`data_migration-win`):** Master file & transactional import/export utilities
- **eBIR (`ebir-win`):** BIR electronic filing generation
