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
    stage('Desplegar staging') {
      steps {
        sh '''
          set +x
          docker rm -f cuidarteplus-backend-staging >/dev/null 2>&1 || true
          docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' cuidarteplus-backend-et > .staging.env
          docker run -d --name cuidarteplus-backend-staging --network cuidarteplus-network --env-file .staging.env cuidarteplus-backend:${BUILD_NUMBER}
          rm -f .staging.env
        '''
      }
    }
    stage('Smoke test') {
      steps {
        sh '''
          CODE=000
          for i in $(seq 1 20); do
            CODE=$(curl -s -o /dev/null -w "%{http_code}" http://cuidarteplus-backend-staging:4000/ || true)
            echo "Backend staging, intento $i -> HTTP $CODE"
            if [ "$CODE" != "000" ] && [ "$CODE" -lt 500 ]; then break; fi
            sleep 3
          done
          if [ "$CODE" = "000" ] || [ "$CODE" -ge 500 ]; then echo "SMOKE TEST BACKEND FALLO"; exit 1; fi
          FCODE=$(curl -s -o /dev/null -w "%{http_code}" http://cuidarteplus-frontend-et:80/ || true)
          echo "Frontend -> HTTP $FCODE"
          if [ "$FCODE" != "200" ]; then echo "SMOKE TEST FRONTEND FALLO"; exit 1; fi
          echo "SMOKE TEST OK"
        '''
      }
    }
  }
  post {
    always {
      sh 'docker rm -f cuidarteplus-backend-staging >/dev/null 2>&1 || true; rm -f .staging.env'
    }
  }
}
