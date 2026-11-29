USE ReliefAIDB;
GO

-- 1. Roles
CREATE TABLE Roles (
    RoleId INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(50) NOT NULL,
    CONSTRAINT UQ_Roles_RoleName UNIQUE (RoleName)
);
GO

-- 2. Users
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) NOT NULL,
    Phone NVARCHAR(20) NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    RoleId INT NOT NULL,
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT FK_Users_Roles
        FOREIGN KEY (RoleId) REFERENCES Roles(RoleId)
);
GO

-- 3. AssistanceRequests
CREATE TABLE AssistanceRequests (
    RequestId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    HelpType NVARCHAR(100) NOT NULL,
    Urgency NVARCHAR(30) NOT NULL,
    Location NVARCHAR(200) NOT NULL,
    Latitude DECIMAL(10,7) NULL,
    Longitude DECIMAL(10,7) NULL,
    PeopleAffected INT NOT NULL,
    Description NVARCHAR(MAX) NULL,
    Status NVARCHAR(30) NULL DEFAULT 'Pending',
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AssistanceRequests_Users
        FOREIGN KEY (UserId) REFERENCES Users(UserId),

    CONSTRAINT CK_AssistanceRequests_PeopleAffected
        CHECK (PeopleAffected > 0)
);
GO

-- 4. Resources
CREATE TABLE Resources (
    ResourceId INT IDENTITY(1,1) PRIMARY KEY,
    ResourceName NVARCHAR(100) NOT NULL,
    Category NVARCHAR(100) NULL,
    Quantity INT NOT NULL DEFAULT 0,
    Unit NVARCHAR(30) NULL,
    Location NVARCHAR(200) NULL,
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT CK_Resources_Quantity
        CHECK (Quantity >= 0)
);
GO

-- 5. Shelters
CREATE TABLE Shelters (
    ShelterId INT IDENTITY(1,1) PRIMARY KEY,
    ShelterName NVARCHAR(150) NOT NULL,
    Location NVARCHAR(200) NOT NULL,
    Latitude DECIMAL(10,7) NULL,
    Longitude DECIMAL(10,7) NULL,
    Capacity INT NOT NULL,
    CurrentOccupancy INT NOT NULL DEFAULT 0,

    CONSTRAINT CK_Shelters_Capacity
        CHECK (Capacity >= 0),

    CONSTRAINT CK_Shelters_CurrentOccupancy
        CHECK (
            CurrentOccupancy IS NOT NULL
            AND CurrentOccupancy >= 0
            AND CurrentOccupancy <= Capacity
        )
);
GO
-- Shelter Allocations
CREATE TABLE ShelterAllocations (
    AllocationId INT IDENTITY(1,1) PRIMARY KEY,
    ShelterId INT NOT NULL,
    RequestId INT NOT NULL,
    PeopleAllocated INT NOT NULL,
    AllocatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),

    CONSTRAINT FK_ShelterAllocations_Shelters
        FOREIGN KEY (ShelterId)
        REFERENCES Shelters(ShelterId),

    CONSTRAINT FK_ShelterAllocations_AssistanceRequests
        FOREIGN KEY (RequestId)
        REFERENCES AssistanceRequests(RequestId),

    CONSTRAINT CK_ShelterAllocations_PeopleAllocated
        CHECK (PeopleAllocated > 0),

    CONSTRAINT UQ_ShelterAllocations_Request
        UNIQUE (RequestId)
);
GO

-- 6. Volunteers
CREATE TABLE Volunteers (
    VolunteerId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    Skills NVARCHAR(300) NULL,
    Availability NVARCHAR(50) NULL,
    Location NVARCHAR(200) NULL,

    CONSTRAINT UQ_Volunteers_UserId UNIQUE (UserId),

    CONSTRAINT FK_Volunteers_Users
        FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

-- 7. ResourceAllocations
CREATE TABLE ResourceAllocations (
    AllocationId INT IDENTITY(1,1) PRIMARY KEY,
    ResourceId INT NOT NULL,
    RequestId INT NOT NULL,
    Quantity INT NOT NULL,
    AllocatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_ResourceAllocations_Resources
        FOREIGN KEY (ResourceId) REFERENCES Resources(ResourceId),

    CONSTRAINT FK_ResourceAllocations_AssistanceRequests
        FOREIGN KEY (RequestId) REFERENCES AssistanceRequests(RequestId),

    CONSTRAINT CK_ResourceAllocations_Quantity
        CHECK (Quantity > 0)
);
GO

-- 8. VolunteerAssignments
CREATE TABLE VolunteerAssignments (
    AssignmentId INT IDENTITY(1,1) PRIMARY KEY,
    VolunteerId INT NOT NULL,
    RequestId INT NULL,
    TaskDescription NVARCHAR(500) NULL,
    Status NVARCHAR(30) NULL DEFAULT 'Assigned',
    AssignedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_VolunteerAssignments_Volunteers
        FOREIGN KEY (VolunteerId) REFERENCES Volunteers(VolunteerId),

    CONSTRAINT FK_VolunteerAssignments_AssistanceRequests
        FOREIGN KEY (RequestId) REFERENCES AssistanceRequests(RequestId)
);
GO
CREATE UNIQUE INDEX UX_VolunteerAssignments_Active
ON VolunteerAssignments (VolunteerId, RequestId)
WHERE Status IN ('Assigned', 'Accepted')
AND RequestId IS NOT NULL;
GO

-- 9. AIRecommendations
CREATE TABLE AIRecommendations (
    RecommendationId INT IDENTITY(1,1) PRIMARY KEY,
    RequestId INT NOT NULL,
    Recommendation NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AIRecommendations_AssistanceRequests
        FOREIGN KEY (RequestId) REFERENCES AssistanceRequests(RequestId)
);
GO

-- 10. Notifications
CREATE TABLE Notifications (
    NotificationId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    Message NVARCHAR(500) NOT NULL,
    IsRead BIT NULL DEFAULT 0,
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Notifications_Users
        FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

-- 11. AuditLogs
CREATE TABLE AuditLogs (
    LogId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NULL,
    Action NVARCHAR(200) NOT NULL,
    Details NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AuditLogs_Users
        FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO