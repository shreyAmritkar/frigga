# Data model

| Collection | Main fields |
|---|---|
| User | name, email (unique), password (bcrypt hash) |
| Workspace | name, type, description, createdBy, inviteCodeHash |
| Membership | user, workspace, role (unique per user and workspace) |
| Complaint | workspace, title, description, category, priority, status, createdBy, assignedTo |
| Comment | complaint, workspace, author, message |
| ActivityLog | complaint, workspace, performedBy, action, oldValue, newValue |

Membership is its own collection because one user can have a different role in each workspace.
