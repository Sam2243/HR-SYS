# Basic HR Database for Microsoft Access

This folder contains a starter schema for a small HR company database.

## Files

- `hr_access_schema.sql`: SQL script with the core HR tables and relationships.

## Included Tables

- `Departments`
- `Positions`
- `Employees`
- `Attendance`
- `LeaveTypes`
- `LeaveRequests`
- `Payroll`

## How to Create the Database in Microsoft Access

1. Open Microsoft Access.
2. Create a new blank database (for example: `HRCompany.accdb`).
3. Go to **Create > Query Design**.
4. Close the "Show Table" dialog if it appears.
5. Switch to **SQL View**.
6. Copy one `CREATE TABLE ...` block at a time from `hr_access_schema.sql`.
7. Run each block using the **Run** button.

> Note: Access can be strict about running multiple statements at once, so execute each `CREATE TABLE` statement separately.

## Suggested Next Steps

- Add a few sample records to `Departments`, `Positions`, and `Employees`.
- Create forms for Employee Master and Leave Requests.
- Add reports for Attendance Summary and Monthly Payroll.
