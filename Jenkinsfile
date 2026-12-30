pipeline {
  agent any
  triggers { pollSCM('H/2 * * * *') }
  options { disableConcurrentBuilds() }
  environment {
    DOCKERHUB_USER = 'muhammadr210'
    RG = 'taskboard-rg'
    APP = 'Taskboard-Muhammad2'
    TAG = "jenkins-${BUILD_NUMBER}"
    IMAGE = "${DOCKERHUB_USER}/taskboard:${TAG}"
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install') { steps { sh 'npm ci' } }
    stage('Build')   { steps { sh 'npm run build' } }
    stage('Test')    { steps { sh 'npm test' } }
    stage('Docker build') { steps { sh 'docker build --build-arg APP_VERSION=$TAG -t $IMAGE .' } }
    stage('Publish') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub', usernameVariable: 'U', passwordVariable: 'P')]) {
          sh 'echo "$P" | docker login -u "$U" --password-stdin && docker push $IMAGE'
        }
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'az-client-id', variable: 'ID'),
                         string(credentialsId: 'az-client-secret', variable: 'SECRET'),
                         string(credentialsId: 'az-tenant-id', variable: 'TENANT')]) {
          sh '''
            az login --service-principal -u "$ID" -p "$SECRET" --tenant "$TENANT" -o none
            az webapp config container set -g $RG -n $APP --container-image-name docker.io/$IMAGE -o none
            az webapp restart -g $RG -n $APP
          '''
        }
      }
    }
    stage('Verify') { steps { sh 'sh verify.sh https://$APP.azurewebsites.net $TAG' } }
  }
  post { always { sh 'docker logout; az logout || true' } }
}
