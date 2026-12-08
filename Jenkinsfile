// Builds the Expo web export and deploys it as a static site served by nginx on 127.0.0.1:6305.
// Cloudflare tunnel routes germanmem.sherifs.de there. Triggered by a GitHub push to main.
pipeline {
  agent any

  tools { nodejs 'NodeJS' }

  environment {
    WEB_ROOT = '/var/www/germanmem'
    PATH     = "/usr/local/bin:/usr/local/sbin:/usr/sbin:${env.PATH}"
  }

  options {
    timestamps()
    disableConcurrentBuilds()
    timeout(time: 20, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Install') {
      steps { sh 'npm ci' }
    }

    stage('Test') {
      steps { sh 'node src/srs.test.mjs' }
    }

    stage('Build') {
      steps { sh 'npx expo export -p web --output-dir dist' }
    }

    stage('Deploy') {
      steps {
        sh '''
          sudo mkdir -p "$WEB_ROOT"
          sudo rsync -a --delete dist/ "$WEB_ROOT/"
          sudo chown -R www-data:www-data "$WEB_ROOT"

          sudo cp deploy/nginx.conf /etc/nginx/sites-available/germanmem
          sudo ln -sf /etc/nginx/sites-available/germanmem /etc/nginx/sites-enabled/germanmem
          sudo nginx -t && sudo nginx -s reload

          sudo cp deploy/monit.conf /etc/monit/conf.d/germanmem.conf
          sudo monit -t && sudo monit reload
        '''
      }
    }

    stage('Smoke test') {
      steps {
        sh '''
          for i in $(seq 1 15); do
            if curl -fsS -o /dev/null http://127.0.0.1:6305/; then echo "site is up"; exit 0; fi
            sleep 1
          done
          echo "site did not come up"; exit 1
        '''
      }
    }
  }

  post {
    success { echo "Deployed build #${env.BUILD_NUMBER} to https://germanmem.sherifs.de" }
    always { cleanWs() }
  }
}
