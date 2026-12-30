# Technical report: Taskboard DevOps deployment
## Aim
Deploy one web application to Azure App Service through two independent CI/CD pipelines.
## Application
Express API and one HTML page: team members, tasks, summary. In-memory storage (limitation).
## Architecture
```mermaid
flowchart LR
 Dev-->GitHub; GitHub-->Jenkins; GitHub-->Actions
 Jenkins-->Hub[Docker Hub]; Actions-->Hub
 Jenkins-->App[Azure App Service]; Actions-->App
 Hub-->App; User-->App
```
## Jenkins pipeline
```mermaid
flowchart LR
 Checkout-->Install-->Build-->Test-->Image[Docker build]-->Publish-->Deploy-->Verify
```
## GitHub Actions pipeline
```mermaid
flowchart LR
 Push-->CI[Install, build, test]-->Image[Build and push]-->Login[Azure OIDC]-->Deploy-->Verify
```
## Comparison
| | Jenkins | GitHub Actions |
|---|---|---|
| Hosting | We run the server | GitHub-hosted runners |
| Config | Jenkinsfile (Groovy) | YAML |
| Azure login | Service principal secret | OIDC, no stored secret |
| Upkeep | Plugins and updates are ours | Mostly GitHub's |
## Results and problems faced
TO FILL after running, with screenshots.
## Member contributions
| Name | Issues / PRs | Work done |
|---|---|---|
| | | |
