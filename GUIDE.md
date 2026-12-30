# Setup guide (do in order)
Replace `USER` (Docker Hub name), `APP` (unique Azure app name), `ORG/REPO`.
Never commit passwords or tokens.

## 1. Run locally
Install Node 24, Git, Docker Desktop. `npm ci`, `npm test`, `npm start`.

## 2. Git and GitHub
Create an empty GitHub repo, then:

    git init && git add . && git commit -m "Add taskboard app"
    git branch -M main
    git remote add origin https://github.com/ORG/REPO.git
    git push -u origin main

(This first push starts Deploy, which fails until steps 4-6 are done.)
Add teammates as collaborators. Create Issues, assign them, add a Project board.
Each member: `git clone`, `git switch -c feature/x`, commit, push, open a PR; another member reviews and merges.
Also show `git status`, `log`, `fetch`, `pull`, `branch`, `checkout`, `merge`.

Merge conflict: two branches edit the `<h1>` line in `public/index.html` differently.
Merge one into main. On the other: `git fetch`, `git merge origin/main`, fix the markers, `git add`, `git commit`, `git push`.

## 3. Docker
    docker build -t USER/taskboard:v1 .
    docker run -d --name tb -p 3000:3000 -e APP_VERSION=v1 USER/taskboard:v1
    docker logs tb && docker stop tb && docker rm tb
    docker login && docker push USER/taskboard:v1
Run `docker run -p 3000:3000 USER/taskboard:v1` on a teammate's PC.
Keep the Docker Hub repo public so Azure can pull without credentials.
(For the "secure access to image" item, make it private and set registry credentials in the App Service Deployment Center.)

## 4. Azure (Cloud Shell, Bash)
    az group create -n taskboard-rg -l southeastasia
    az appservice plan create -g taskboard-rg -n tb-plan --is-linux --sku B1
    az webapp create -g taskboard-rg -p tb-plan -n APP --container-image-name docker.io/USER/taskboard:v1
    az webapp config appsettings set -g taskboard-rg -n APP --settings WEBSITES_PORT=3000
B1 costs credit: delete the group after grading. If the region is blocked, pick an allowed one.
If your URL is not `https://APP.azurewebsites.net`, edit the URL in Jenkinsfile and deploy.yml.

## 5. GitHub Actions login (OIDC, no password)
    az identity create -g taskboard-rg -n tb-github
    az identity federated-credential create -g taskboard-rg --identity-name tb-github -n main \
      --issuer https://token.actions.githubusercontent.com \
      --subject repo:ORG/REPO:ref:refs/heads/main --audiences api://AzureADTokenExchange
    az role assignment create --role "Website Contributor" \
      --assignee $(az identity show -g taskboard-rg -n tb-github --query principalId -o tsv) \
      --scope $(az group show -n taskboard-rg --query id -o tsv)
    az identity show -g taskboard-rg -n tb-github --query clientId -o tsv
    az account show --query "{tenant:tenantId,subscription:id}"
In repo Settings > Secrets and variables > Actions:
- Variables: DOCKERHUB_USER, AZURE_APP, AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_SUBSCRIPTION_ID
- Secret: DOCKERHUB_TOKEN (Docker Hub access token)
If login reports a subject mismatch, copy the subject shown in the error into the federated credential.

## 6. Jenkins
    docker build -t tb-jenkins jenkins
    docker run -d --name jenkins -u root -p 8080:8080 -v jenkins_home:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock tb-jenkins
    docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
(Root plus the Docker socket is for a lab only.)
Open localhost:8080, install suggested plugins.
Create the service principal:

    az ad sp create-for-rbac -n tb-jenkins --role "Website Contributor" --scopes $(az group show -n taskboard-rg --query id -o tsv)

If your university blocks this, ask the Azure admin, or run Jenkins on an Azure VM with a managed identity and use `az login --identity`.
Add credentials with these IDs: `dockerhub` (username + token), `az-client-id`, `az-client-secret`, `az-tenant-id` (secret text).
Edit `CHANGE_ME` in Jenkinsfile, commit. New Item > Pipeline > Pipeline script from SCM > Git > repo URL, branch `*/main`.
Run once by hand so the polling trigger registers.

Both pipelines deploy on a push to main to the same app, so they can overwrite each other and fail Verify.
While demonstrating one, disable the other (disable the Jenkins job, or the Deploy workflow).

## 7. Scenarios (screenshot each)
- A success: change some page text, merge to main.
- B failed build: in test/app.test.js change `done: 1` to `done: 2`, push, read the log, revert.
- C release: add a feature (e.g. delete task) through a PR.
- D recovery: `az webapp config container set -g taskboard-rg -n APP --container-image-name docker.io/USER/taskboard:GOOD_TAG`, restart, check /health.

## 8. Monitoring
`az webapp log config -g taskboard-rg -n APP --docker-container-logging filesystem`
`az webapp log tail -g taskboard-rg -n APP`
Portal: Deployment Center logs, Monitor > Metrics (requests, response time, HTTP 5xx),
Application Insights > Availability > Standard test on `/health`.
