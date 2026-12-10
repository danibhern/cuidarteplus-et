pipeline {
  agent any
  stages {
    stage('Instalar dependencias') {
      steps {
        sh 'cd BACKEND && npm ci'
        sh 'cd FRONTEND && npm ci'
      }
    }
    stage('Auditoria de dependencias') {
      steps {
        sh '''
          mkdir -p reports
          (cd BACKEND && npm audit --omit=dev --json > ../reports/npm-audit-backend.json || true)
          (cd FRONTEND && npm audit --omit=dev --json > ../reports/npm-audit-frontend.json || true)
        '''
        archiveArtifacts artifacts: 'reports/*.json', allowEmptyArchive: true
      }
    }
    stage('Analisis SonarQube') {
      steps {
        withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
          sh '''
            docker run --rm --network cicd-net --volumes-from jenkins -w "$WORKSPACE" \
              -e SONAR_HOST_URL=http://sonarqube-cuidarte:9000 -e SONAR_TOKEN \
              sonarsource/sonar-scanner-cli \
              -Dsonar.projectKey=cuidarteplus -Dsonar.projectName="Cuidarte+" \
              -Dsonar.projectBaseDir="$WORKSPACE" \
              -Dsonar.working.directory=/tmp/.scannerwork \
              -Dsonar.sources=BACKEND/src,FRONTEND/src \
              -Dsonar.exclusions='**/node_modules/**,**/dist/**'
          '''
        }
      }
    }
    stage('Construir imagen backend') {
      steps {
        sh 'docker build -t cuidarteplus-backend:${BUILD_NUMBER} BACKEND'
      }
    }
  }
}
