pipeline {
  agent any
  stages {
    stage('Instalar dependencias') {
      steps {
        sh 'cd BACKEND && npm ci'
        sh 'cd FRONTEND && npm ci'
      }
    }
    stage('ESLint frontend') {
      steps {
        sh '''
          mkdir -p reports
          cd FRONTEND && npx eslint . -f json -o ../reports/eslint-frontend.json || true
        '''
        archiveArtifacts artifacts: 'reports/eslint-frontend.json', allowEmptyArchive: true
      }
    }
    stage('Pruebas con cobertura') {
      steps {
        sh 'cd BACKEND && npm test'
        archiveArtifacts artifacts: 'BACKEND/coverage/lcov.info', allowEmptyArchive: true
      }
    }
    stage('Auditoria de dependencias') {
      steps {
        sh '''
          mkdir -p reports
          (cd BACKEND && npm audit --omit=dev --json > ../reports/npm-audit-backend.json || true)
          (cd FRONTEND && npm audit --omit=dev --json > ../reports/npm-audit-frontend.json || true)
        '''
        archiveArtifacts artifacts: 'reports/npm-audit-*.json', allowEmptyArchive: true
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
              -Dsonar.tests=BACKEND/tests \
              -Dsonar.javascript.lcov.reportPaths=BACKEND/coverage/lcov.info \
              -Dsonar.exclusions='**/node_modules/**,**/dist/**,**/coverage/**'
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
