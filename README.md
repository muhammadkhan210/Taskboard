# Taskboard
Small team task manager. Modules: **Team members**, **Tasks**, **Dashboard summary**.
Stack: Node.js 24, Express, Docker, Jenkins, GitHub Actions, Azure App Service.
Data is kept in memory and resets on restart.

## Run
    npm ci && npm test && npm start     # http://localhost:3000
    docker build -t taskboard . && docker run -p 3000:3000 taskboard
