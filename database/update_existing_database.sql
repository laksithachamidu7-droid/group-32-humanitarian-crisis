USE ReliefAIDB;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;

-- This script updates an EXISTING database. It does not drop tables or delete rows.
BEGIN TRY
    BEGIN TRANSACTION;

    IF OBJECT_ID(N'dbo.Resources', N'U') IS NULL
        THROW 51000, 'dbo.Resources table was not found. Confirm that the existing schema is installed.', 1;
    IF OBJECT_ID(N'dbo.Shelters', N'U') IS NULL
        THROW 51001, 'dbo.Shelters table was not found. Confirm that the existing schema is installed.', 1;
    IF COL_LENGTH(N'dbo.Resources', N'Quantity') IS NULL
        THROW 51002, 'Resources.Quantity column was not found.', 1;
    IF COL_LENGTH(N'dbo.Shelters', N'CurrentOccupancy') IS NULL
        THROW 51003, 'Shelters.CurrentOccupancy column was not found.', 1;

    -- Add DEFAULT (0) only when Quantity has no default constraint.
    IF NOT EXISTS (
        SELECT 1
        FROM sys.default_constraints dc
        JOIN sys.columns c
          ON c.object_id = dc.parent_object_id
         AND c.column_id = dc.parent_column_id
        WHERE dc.parent_object_id = OBJECT_ID(N'dbo.Resources')
          AND c.name = N'Quantity'
    )
    BEGIN
        ALTER TABLE dbo.Resources
        ADD CONSTRAINT DF_Resources_Quantity DEFAULT (0) FOR Quantity;
    END;

    -- Refuse to change nullability if existing rows contain NULL.
    IF EXISTS (SELECT 1 FROM dbo.Shelters WHERE CurrentOccupancy IS NULL)
        THROW 51004, 'Shelters.CurrentOccupancy contains NULL. Review and correct those rows before running this update.', 1;

    IF EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = 'dbo'
          AND TABLE_NAME = 'Shelters'
          AND COLUMN_NAME = 'CurrentOccupancy'
          AND IS_NULLABLE = 'YES'
    )
        ALTER TABLE dbo.Shelters ALTER COLUMN CurrentOccupancy INT NOT NULL;
    -- Check required tables before querying them.
    IF OBJECT_ID(N'dbo.AssistanceRequests', N'U') IS NULL
       THROW 51010, 'dbo.AssistanceRequests table was not found.', 1;

    IF OBJECT_ID(N'dbo.ResourceAllocations', N'U') IS NULL
       THROW 51011, 'dbo.ResourceAllocations table was not found.', 1;

    -- Validate existing data before adding CHECK constraints.
    IF EXISTS (SELECT 1 FROM dbo.Resources WHERE Quantity < 0)
        THROW 51005, 'Resources contains negative Quantity values.', 1;
    IF EXISTS (SELECT 1 FROM dbo.AssistanceRequests WHERE PeopleAffected <= 0)
        THROW 51006, 'AssistanceRequests contains PeopleAffected values <= 0.', 1;
    IF EXISTS (SELECT 1 FROM dbo.Shelters WHERE Capacity < 0)
        THROW 51007, 'Shelters contains negative Capacity values.', 1;
    IF EXISTS (SELECT 1 FROM dbo.Shelters WHERE CurrentOccupancy < 0 OR CurrentOccupancy > Capacity)
        THROW 51008, 'Shelters contains invalid CurrentOccupancy values.', 1;
    IF EXISTS (SELECT 1 FROM dbo.ResourceAllocations WHERE Quantity <= 0)
        THROW 51009, 'ResourceAllocations contains Quantity values <= 0.', 1;

    -- Add each required CHECK constraint only if its name is not already present on that table.
    IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID(N'dbo.Resources') AND name = N'CK_Resources_Quantity')
        ALTER TABLE dbo.Resources ADD CONSTRAINT CK_Resources_Quantity CHECK (Quantity >= 0);

    IF OBJECT_ID(N'dbo.AssistanceRequests', N'U') IS NULL
        THROW 51010, 'dbo.AssistanceRequests table was not found.', 1;
    IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID(N'dbo.AssistanceRequests') AND name = N'CK_AssistanceRequests_PeopleAffected')
        ALTER TABLE dbo.AssistanceRequests ADD CONSTRAINT CK_AssistanceRequests_PeopleAffected CHECK (PeopleAffected > 0);

    IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID(N'dbo.Shelters') AND name = N'CK_Shelters_Capacity')
        ALTER TABLE dbo.Shelters ADD CONSTRAINT CK_Shelters_Capacity CHECK (Capacity >= 0);

    IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID(N'dbo.Shelters') AND name = N'CK_Shelters_CurrentOccupancy')
        ALTER TABLE dbo.Shelters ADD CONSTRAINT CK_Shelters_CurrentOccupancy CHECK (CurrentOccupancy >= 0 AND CurrentOccupancy <= Capacity);

    IF OBJECT_ID(N'dbo.ResourceAllocations', N'U') IS NULL
        THROW 51011, 'dbo.ResourceAllocations table was not found.', 1;
    IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID(N'dbo.ResourceAllocations') AND name = N'CK_ResourceAllocations_Quantity')
        ALTER TABLE dbo.ResourceAllocations ADD CONSTRAINT CK_ResourceAllocations_Quantity CHECK (Quantity > 0);

        -- Prevent duplicate active volunteer assignments
    IF OBJECT_ID(N'dbo.VolunteerAssignments', N'U') IS NULL
        THROW 51020, 'VolunteerAssignments table was not found.', 1;

    IF NOT EXISTS (
        SELECT 1
        FROM sys.indexes
        WHERE object_id = OBJECT_ID(N'dbo.VolunteerAssignments')
        AND name = N'UX_VolunteerAssignments_Active'
    )
    BEGIN
        IF EXISTS (
            SELECT VolunteerId, RequestId
            FROM dbo.VolunteerAssignments
            WHERE Status IN ('Assigned', 'Accepted')
            AND RequestId IS NOT NULL
            GROUP BY VolunteerId, RequestId
            HAVING COUNT(*) > 1
        )
            THROW 51021, 'Duplicate active volunteer assignments exist.', 1;

        CREATE UNIQUE INDEX UX_VolunteerAssignments_Active
        ON dbo.VolunteerAssignments (VolunteerId, RequestId)
        WHERE Status IN ('Assigned', 'Accepted')
        AND RequestId IS NOT NULL;
    END;
    IF OBJECT_ID(N'dbo.ShelterAllocations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ShelterAllocations (
        AllocationId INT IDENTITY(1,1) PRIMARY KEY,
        ShelterId INT NOT NULL,
        RequestId INT NOT NULL,
        PeopleAllocated INT NOT NULL,
        AllocatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),

        CONSTRAINT FK_ShelterAllocations_Shelters
            FOREIGN KEY (ShelterId)
            REFERENCES dbo.Shelters(ShelterId),

        CONSTRAINT FK_ShelterAllocations_AssistanceRequests
            FOREIGN KEY (RequestId)
            REFERENCES dbo.AssistanceRequests(RequestId),

        CONSTRAINT CK_ShelterAllocations_PeopleAllocated
            CHECK (PeopleAllocated > 0),

        CONSTRAINT UQ_ShelterAllocations_Request
            UNIQUE (RequestId)
    );
END;
    COMMIT TRANSACTION;
    PRINT 'Database update completed. Existing rows were not deleted.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
