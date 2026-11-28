```sql
USE ReliefAIDB;
GO

-- 1. Roles Table
CREATE TABLE Roles (
    RoleId INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(50) NOT NULL UNIQUE
);
GO

-- 2. Users Table
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    Phone NVARCHAR(20),
    PasswordHash NVARCHAR(255) NOT NULL,
    RoleId INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (RoleId) REFERENCES Roles(RoleId)
);
GO

-- 3. Assistance Requests Table
CREATE TABLE AssistanceRequests (
    RequestId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    HelpType NVARCHAR(100) NOT NULL,
    Urgency NVARCHAR(30) NOT NULL,
    Location NVARCHAR(200) NOT NULL,
    Latitude DECIMAL(10,7),
    Longitude DECIMAL(10,7),
    PeopleAffected INT NOT NULL,
    Description NVARCHAR(MAX),
    Status NVARCHAR(30) DEFAULT 'Pending',
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

-- 4. Resources Table
CREATE TABLE Resources (
    ResourceId INT IDENTITY(1,1) PRIMARY KEY,
    ResourceName NVARCHAR(100) NOT NULL,
    Category NVARCHAR(100),
    Quantity INT NOT NULL DEFAULT 0,
    Unit NVARCHAR(30),
    Location NVARCHAR(200),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- 5. Shelters Table
CREATE TABLE Shelters (
    ShelterId INT IDENTITY(1,1) PRIMARY KEY,
    ShelterName NVARCHAR(150) NOT NULL,
    Location NVARCHAR(200) NOT NULL,
    Latitude DECIMAL(10,7),
    Longitude DECIMAL(10,7),
    Capacity INT NOT NULL,
    CurrentOccupancy INT NOT NULL DEFAULT 0
);
GO

-- 6. Volunteers Table
CREATE TABLE Volunteers (
    VolunteerId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL UNIQUE,
    Skills NVARCHAR(300),
    Availability NVARCHAR(50),
    Location NVARCHAR(200),
    FOREIGN