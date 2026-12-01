
# Requirements Analysis
## RELIEF AI – Humanitarian Crisis Management and Aid Coordination Platform

**Contributor:** H.K.M.M. Malindi  
**Index Number:** 39312  
**Group:** 32  
**Module:** SE205.3 – Software Architecture

## 1. Introduction

The RELIEF AI system aims to support humanitarian crisis management by organising emergency assistance requests and improving coordination between affected citizens, coordinators and volunteers.

The system provides a digital platform for submitting assistance requests, managing requests and viewing relevant information through role-oriented interfaces.

## 2. Functional Requirements

The prototype addresses the following functional requirements:

1. Display the system home page.
2. Provide a citizen assistance request form.
3. Collect help category, urgency, location, affected-person count and description.
4. Display a map for location selection.
5. Provide sign-in and volunteer registration demonstration screens.
6. Display citizen request information.
7. Provide a coordinator dashboard with request filters and details.
8. Display volunteer sample assignments.
9. Allow users to register through the backend API.
10. Authenticate users and issue JWT tokens.
11. Allow Victim-role users to create and retrieve their own assistance requests.
12. Allow Admin-role users to retrieve all requests and update request statuses.
13. Allow administrators to list registered users.

## 3. Non-Functional Requirements

The system considers the following non-functional requirements:

**Maintainability:** Separation of the client, controllers, DTOs, models and database context.

**Data Consistency:** Relational primary keys and foreign keys help maintain data consistency.

**Security:** Password hashing, JWT validation and role-based endpoint restrictions provide security foundations.

**Usability:** Separate dashboards, form validation and status and urgency labels improve usability.

**Future Improvements:** Production-level availability, performance, accessibility testing, encryption policies, rate limiting, monitoring, backups, resilience and scalability require further work.

## 4. User Roles

The system includes the following main roles:

- Admin – Manages administrative operations.
- Victim – Registers and submits assistance requests.
- Volunteer – Represents volunteers who support humanitarian activities.
- Donor – Represents individuals who provide donations.

The client interface demonstrates Citizen, Coordinator and Volunteer journeys. In the backend and database, the citizen role is named Victim.

## 5. Use Case Analysis

The main use cases represented in the prototype include:

- User registration.
- User login and authentication.
- Submitting assistance requests.
- Retrieving personal assistance requests.
- Viewing all assistance requests as an administrator.
- Updating assistance request statuses.
- Viewing volunteer and coordinator dashboards.

The use case overview represents the demonstrated prototype functionality. The client sign-in is demo-only and does not prove integration with backend authentication.

## 6. Requirements Limitations

Some requirements are not fully implemented in the current prototype.

These include live AI services, complete resource and shelter allocation workflows, donor management, partner organisation management, email and SMS delivery, full mapping services and complete frontend-to-backend integration.

These features are considered future development requirements.

## 7. Conclusion

The requirements analysis identifies the main functional and non-functional requirements of the RELIEF AI system. It also defines the user roles and the main system interactions.

This analysis provides a foundation for the system architecture and further development of the humanitarian assistance coordination platform.
