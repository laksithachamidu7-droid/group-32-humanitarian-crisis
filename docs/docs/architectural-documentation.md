
# Architectural Documentation
## RELIEF AI – Humanitarian Crisis Management and Aid Coordination Platform

**Contributor:** H.K.M.M. Malindi  
**Index Number:** 39312  
**Group:** 32  
**Module:** SE205.3 – Software Architecture

## 1. Architecture Overview

The RELIEF AI project follows a client–API–database architecture.

The frontend is developed as a React single-page application. The backend is implemented as a single ASP.NET Core Web API application, organised into controllers, DTOs, entity models and a database context.

SQL Server is used for relational data storage, while Entity Framework Core handles database operations.

The backend architecture is best described as a Layered Modular Monolith rather than a microservices architecture.

## 2. Logical Architecture

The main logical components are:

- Presentation Layer – React frontend application.
- API Layer – ASP.NET Core Web API controllers.
- Data Transfer Layer – DTOs for handling API request and response data.
- Domain Layer – Entity models representing system data.
- Data Access Layer – Entity Framework Core and DbContext.
- Database Layer – SQL Server relational database.

The logical architecture is illustrated in Figure 2 of the project report.

**Integration Status:** The client-to-API connection represents the intended integration boundary. The supplied React pages currently use local sample data and do not demonstrate HTTP calls to the backend API.

## 3. Frontend Architecture

The frontend uses:

- React 18
- React Router 6
- Vite
- Leaflet
- React-Leaflet

The main frontend pages include:

- Home Page
- Assistance Request Form
- Sign-in Page
- Volunteer Registration
- Coordinator Dashboard
- Request Details
- Citizen Dashboard
- Volunteer Dashboard

Reusable components include the navigation bar and urgency/status chips.

The sampleData.js file provides fictional requests, volunteer profiles and dashboard records.

The sign-in interface uses demo authentication, and volunteer registration data is not currently saved.

## 4. Backend Architecture

The backend is developed using C# and ASP.NET Core Web API targeting .NET 10.

The main backend components include:

**Program.cs:** Registers controllers, password hashing, JWT bearer authentication, OpenAPI support and SQL Server DbContext.

**AuthController:** Handles user registration, login and initial administrator setup.

**AssistanceRequestsController:** Handles assistance request creation, personal request retrieval, administrator request retrieval and status updates.

**AdminController:** Provides an administrator-only user listing endpoint.

**DatabaseController:** Provides a database connectivity test endpoint.

The backend uses authentication and role-based authorisation to restrict protected operations.

## 5. Database Architecture

SQL Server is used as the relational database, and Entity Framework Core provides object-relational mapping.

The ReliefAIDbContext contains DbSets for the following entities:

1. AI Recommendations
2. Assistance Requests
3. Audit Logs
4. Notifications
5. Resources
6. Resource Allocations
7. Roles
8. Shelters
9. Users
10. Volunteers
11. Volunteer Assignments

The database schema contains eleven corresponding tables.

Primary keys, foreign keys, unique constraints and default timestamps help maintain data integrity.

## 6. External Services

The frontend includes Leaflet and React-Leaflet for the client-side map interface.

The request form provides a map interface for selecting a location.

However, production geocoding, route calculation and external mapping service integration are not evidenced in the supplied project.

A live AI provider, email service, SMS gateway, push-notification provider and payment gateway are also not currently integrated.

## 7. Deployment Architecture

Figure 3 of the project report presents the proposed deployment architecture.

The proposed deployment includes:

- Browser Client
- ASP.NET Core API Host
- SQL Server Host

This represents a logical deployment proposal and not a verified live production deployment.

Production deployment should use HTTPS, protected configuration and restricted database network access.

## 8. Architectural Decisions

The project uses a layered modular monolith architecture.

The main architectural decisions include:

- React for the frontend.
- ASP.NET Core Web API for backend services.
- SQL Server for relational data storage.
- Entity Framework Core for database operations.
- JWT bearer tokens for authentication.
- Role claims for endpoint access restrictions.
- Dependency Injection for managing backend dependencies.
- DTOs for separating HTTP request data from entity models.

These decisions provide a manageable architectural foundation for the prototype.

## 9. Architecture Limitations

The following limitations were identified:

- Frontend and backend API integration is not completed.
- The frontend currently uses sample data for its dashboard workflows.
- The deployment architecture is proposed rather than production-deployed.
- Live AI services are not implemented.
- Complete resource and shelter allocation workflows are outstanding.
- External communication services are not integrated.

These limitations should be considered in future development.

## 10. Conclusion

The architectural documentation describes the structure, technologies, components and architectural decisions of the RELIEF AI project.

It explains how the React frontend, ASP.NET Core Web API and SQL Server database are organised.

This documentation provides a clear architectural reference for understanding the current prototype and its future development requirements.
