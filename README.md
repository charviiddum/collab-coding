# Collaborative Code Editor

A real-time collaborative code editor that allows multiple users to work in shared coding environments, execute code, and communicate through integrated chat.

## Features

- Real-time Collaboration: Synchronize code changes across users using Socket.IO.

- Multi-language Support: Write and execute JavaScript and Python.

- Role-based Access Control:

    Owner: Full room control and sharing permissions.

    Editor: View, edit, run, and download code.

    Viewer: View and execute code without editing or accessing chat.

- Integrated Chat: Real-time communication between permitted room members.

- Room Management: Create rooms and invite users through shareable links.

- Code Execution: Execute code in isolated Docker containers.

- Authentication: JWT-based authentication with refresh token support.

- Console Output: View execution results and errors.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Code Editor | CodeMirror |
| Styling | CSS, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Real-time Communication | Socket.IO |
| Authentication | JSON Web Tokens (JWT) |
| Code Execution | Docker |
| API Communication | REST APIs |
| Version Control | Git, GitHub |
