CREATE TABLE Departments (
    DepartmentID AUTOINCREMENT CONSTRAINT PK_Departments PRIMARY KEY,
    DepartmentName TEXT(100) NOT NULL,
    DepartmentCode TEXT(20)
);

CREATE TABLE Positions (
    PositionID AUTOINCREMENT CONSTRAINT PK_Positions PRIMARY KEY,
    PositionTitle TEXT(100) NOT NULL,
    DepartmentID LONG,
    IsActive YESNO DEFAULT TRUE,
    CONSTRAINT FK_Positions_Departments
        FOREIGN KEY (DepartmentID) REFERENCES Departments (DepartmentID)
);

CREATE TABLE Employees (
    EmployeeID AUTOINCREMENT CONSTRAINT PK_Employees PRIMARY KEY,
    EmployeeCode TEXT(20),
    FirstName TEXT(50) NOT NULL,
    LastName TEXT(50) NOT NULL,
    Gender TEXT(20),
    DateOfBirth DATETIME,
    Email TEXT(120),
    Phone TEXT(30),
    Address1 TEXT(255),
    City TEXT(100),
    StateProvince TEXT(100),
    PostalCode TEXT(20),
    Country TEXT(100),
    HireDate DATETIME NOT NULL,
    EmploymentStatus TEXT(30) DEFAULT 'Active',
    DepartmentID LONG,
    PositionID LONG,
    ManagerEmployeeID LONG,
    BaseSalary CURRENCY,
    IsActive YESNO DEFAULT TRUE,
    CONSTRAINT FK_Employees_Departments
        FOREIGN KEY (DepartmentID) REFERENCES Departments (DepartmentID),
    CONSTRAINT FK_Employees_Positions
        FOREIGN KEY (PositionID) REFERENCES Positions (PositionID),
    CONSTRAINT FK_Employees_Manager
        FOREIGN KEY (ManagerEmployeeID) REFERENCES Employees (EmployeeID)
);

CREATE TABLE Attendance (
    AttendanceID AUTOINCREMENT CONSTRAINT PK_Attendance PRIMARY KEY,
    EmployeeID LONG NOT NULL,
    AttendanceDate DATETIME NOT NULL,
    CheckInTime DATETIME,
    CheckOutTime DATETIME,
    AttendanceStatus TEXT(30) DEFAULT 'Present',
    Notes TEXT(255),
    CONSTRAINT FK_Attendance_Employees
        FOREIGN KEY (EmployeeID) REFERENCES Employees (EmployeeID)
);

CREATE TABLE LeaveTypes (
    LeaveTypeID AUTOINCREMENT CONSTRAINT PK_LeaveTypes PRIMARY KEY,
    LeaveTypeName TEXT(50) NOT NULL,
    AnnualAllowanceDays DOUBLE DEFAULT 0
);

CREATE TABLE LeaveRequests (
    LeaveRequestID AUTOINCREMENT CONSTRAINT PK_LeaveRequests PRIMARY KEY,
    EmployeeID LONG NOT NULL,
    LeaveTypeID LONG NOT NULL,
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    RequestedOn DATETIME DEFAULT NOW(),
    ApprovalStatus TEXT(20) DEFAULT 'Pending',
    ApprovedByEmployeeID LONG,
    ApprovalDate DATETIME,
    Reason LONGTEXT,
    CONSTRAINT FK_LeaveRequests_Employees
        FOREIGN KEY (EmployeeID) REFERENCES Employees (EmployeeID),
    CONSTRAINT FK_LeaveRequests_LeaveTypes
        FOREIGN KEY (LeaveTypeID) REFERENCES LeaveTypes (LeaveTypeID),
    CONSTRAINT FK_LeaveRequests_Approver
        FOREIGN KEY (ApprovedByEmployeeID) REFERENCES Employees (EmployeeID)
);

CREATE TABLE Payroll (
    PayrollID AUTOINCREMENT CONSTRAINT PK_Payroll PRIMARY KEY,
    EmployeeID LONG NOT NULL,
    PayPeriodStart DATETIME NOT NULL,
    PayPeriodEnd DATETIME NOT NULL,
    GrossPay CURRENCY NOT NULL,
    Deductions CURRENCY DEFAULT 0,
    NetPay CURRENCY NOT NULL,
    PaymentDate DATETIME,
    PaymentMethod TEXT(30),
    CONSTRAINT FK_Payroll_Employees
        FOREIGN KEY (EmployeeID) REFERENCES Employees (EmployeeID)
);

INSERT INTO Departments (DepartmentName, DepartmentCode) VALUES ('Human Resources', 'HR');
INSERT INTO Departments (DepartmentName, DepartmentCode) VALUES ('Information Technology', 'IT');
INSERT INTO Departments (DepartmentName, DepartmentCode) VALUES ('Finance', 'FIN');
INSERT INTO Departments (DepartmentName, DepartmentCode) VALUES ('Operations', 'OPS');

INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('HR Manager', 1, TRUE);
INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('HR Executive', 1, TRUE);
INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('IT Manager', 2, TRUE);
INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('Software Engineer', 2, TRUE);
INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('Accountant', 3, TRUE);
INSERT INTO Positions (PositionTitle, DepartmentID, IsActive) VALUES ('Operations Coordinator', 4, TRUE);

INSERT INTO Employees (
    EmployeeCode, FirstName, LastName, Gender, DateOfBirth, Email, Phone, Address1, City,
    StateProvince, PostalCode, Country, HireDate, EmploymentStatus, DepartmentID, PositionID,
    ManagerEmployeeID, BaseSalary, IsActive
) VALUES (
    'EMP001', 'Anita', 'Sharma', 'Female', #1988-05-14#, 'anita.sharma@hrcompany.com',
    '+91-9000000001', '12 Green Park', 'Delhi', 'Delhi', '110016', 'India',
    #2020-01-15#, 'Active', 1, 1, Null, 95000, TRUE
);

INSERT INTO Employees (
    EmployeeCode, FirstName, LastName, Gender, DateOfBirth, Email, Phone, Address1, City,
    StateProvince, PostalCode, Country, HireDate, EmploymentStatus, DepartmentID, PositionID,
    ManagerEmployeeID, BaseSalary, IsActive
) VALUES (
    'EMP002', 'Rahul', 'Mehta', 'Male', #1992-08-20#, 'rahul.mehta@hrcompany.com',
    '+91-9000000002', '45 Lake Road', 'Mumbai', 'Maharashtra', '400001', 'India',
    #2021-06-10#, 'Active', 1, 2, 1, 55000, TRUE
);

INSERT INTO Employees (
    EmployeeCode, FirstName, LastName, Gender, DateOfBirth, Email, Phone, Address1, City,
    StateProvince, PostalCode, Country, HireDate, EmploymentStatus, DepartmentID, PositionID,
    ManagerEmployeeID, BaseSalary, IsActive
) VALUES (
    'EMP003', 'Neha', 'Gupta', 'Female', #1990-11-03#, 'neha.gupta@hrcompany.com',
    '+91-9000000003', '78 Tech Street', 'Bengaluru', 'Karnataka', '560001', 'India',
    #2019-09-01#, 'Active', 2, 3, Null, 105000, TRUE
);

INSERT INTO Employees (
    EmployeeCode, FirstName, LastName, Gender, DateOfBirth, Email, Phone, Address1, City,
    StateProvince, PostalCode, Country, HireDate, EmploymentStatus, DepartmentID, PositionID,
    ManagerEmployeeID, BaseSalary, IsActive
) VALUES (
    'EMP004', 'Arjun', 'Rao', 'Male', #1995-03-28#, 'arjun.rao@hrcompany.com',
    '+91-9000000004', '90 Innovation Ave', 'Hyderabad', 'Telangana', '500001', 'India',
    #2022-02-14#, 'Active', 2, 4, 3, 72000, TRUE
);

INSERT INTO Employees (
    EmployeeCode, FirstName, LastName, Gender, DateOfBirth, Email, Phone, Address1, City,
    StateProvince, PostalCode, Country, HireDate, EmploymentStatus, DepartmentID, PositionID,
    ManagerEmployeeID, BaseSalary, IsActive
) VALUES (
    'EMP005', 'Priya', 'Nair', 'Female', #1991-07-19#, 'priya.nair@hrcompany.com',
    '+91-9000000005', '6 Palm Residency', 'Chennai', 'Tamil Nadu', '600001', 'India',
    #2020-11-05#, 'Active', 3, 5, Null, 68000, TRUE
);

INSERT INTO LeaveTypes (LeaveTypeName, AnnualAllowanceDays) VALUES ('Casual Leave', 12);
INSERT INTO LeaveTypes (LeaveTypeName, AnnualAllowanceDays) VALUES ('Sick Leave', 10);
INSERT INTO LeaveTypes (LeaveTypeName, AnnualAllowanceDays) VALUES ('Earned Leave', 15);
INSERT INTO LeaveTypes (LeaveTypeName, AnnualAllowanceDays) VALUES ('Maternity Leave', 180);

INSERT INTO Attendance (EmployeeID, AttendanceDate, CheckInTime, CheckOutTime, AttendanceStatus, Notes)
VALUES (2, #2026-04-15#, #2026-04-15 09:12#, #2026-04-15 18:08#, 'Present', 'On-time check-in');
INSERT INTO Attendance (EmployeeID, AttendanceDate, CheckInTime, CheckOutTime, AttendanceStatus, Notes)
VALUES (4, #2026-04-15#, #2026-04-15 09:35#, #2026-04-15 18:22#, 'Present', 'Late due to traffic');
INSERT INTO Attendance (EmployeeID, AttendanceDate, CheckInTime, CheckOutTime, AttendanceStatus, Notes)
VALUES (5, #2026-04-15#, Null, Null, 'Leave', 'Approved sick leave');

INSERT INTO LeaveRequests (
    EmployeeID, LeaveTypeID, StartDate, EndDate, RequestedOn, ApprovalStatus,
    ApprovedByEmployeeID, ApprovalDate, Reason
) VALUES (
    5, 2, #2026-04-14#, #2026-04-15#, #2026-04-13#, 'Approved', 1, #2026-04-13#,
    'Viral fever and advised rest by doctor.'
);

INSERT INTO LeaveRequests (
    EmployeeID, LeaveTypeID, StartDate, EndDate, RequestedOn, ApprovalStatus,
    ApprovedByEmployeeID, ApprovalDate, Reason
) VALUES (
    4, 1, #2026-04-20#, #2026-04-22#, #2026-04-16#, 'Pending', Null, Null,
    'Family function out of station.'
);

INSERT INTO Payroll (
    EmployeeID, PayPeriodStart, PayPeriodEnd, GrossPay, Deductions, NetPay, PaymentDate, PaymentMethod
) VALUES (
    2, #2026-04-01#, #2026-04-30#, 55000, 3500, 51500, #2026-05-01#, 'Bank Transfer'
);

INSERT INTO Payroll (
    EmployeeID, PayPeriodStart, PayPeriodEnd, GrossPay, Deductions, NetPay, PaymentDate, PaymentMethod
) VALUES (
    4, #2026-04-01#, #2026-04-30#, 72000, 5000, 67000, #2026-05-01#, 'Bank Transfer'
);

INSERT INTO Payroll (
    EmployeeID, PayPeriodStart, PayPeriodEnd, GrossPay, Deductions, NetPay, PaymentDate, PaymentMethod
) VALUES (
    5, #2026-04-01#, #2026-04-30#, 68000, 4200, 63800, #2026-05-01#, 'Bank Transfer'
);
