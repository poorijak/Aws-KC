def sendNotificationToN8n(String status, String stageName) {
    def payload = [
        project  : env.JOB_NAME,
        stage    : stageName,
        status   : status,
        build    : env.BUILD_NUMBER,
        image    : "${env.DOCKER_REPO}:${env.IMAGE_TAG ?: 'N/A'}",
        container: env.APP_NAME,
        url      : "http://127.0.0.1:${env.HOST_PORT}/",
        timestamp: new Date().format("yyyy-MM-dd'T'HH:mm:ssXXX")
    ]

    try {
        withCredentials([string(credentialsId: 'n8n-webhook-aws-kc', variable: 'N8N_WEBHOOK_URL')]) {
            httpRequest acceptType: 'APPLICATION_JSON',
                        contentType: 'APPLICATION_JSON',
                        httpMode: 'POST',
                        requestBody: groovy.json.JsonOutput.toJson(payload),
                        url: env.N8N_WEBHOOK_URL,
                        validResponseCodes: '200:299'
        }
    } catch (err) {
        echo "Failed to send n8n webhook (${status}): ${err}"
    }
}

def withDeploySsh(Closure body) {
    def tempDir = pwd(tmp: true)
    dir(tempDir) {
        writeFile file: 'aws-kc-known-hosts', text: "${env.DEPLOY_HOST_ENTRY}\n"
    }
    withEnv(["DEPLOY_KNOWN_HOSTS=${tempDir}/aws-kc-known-hosts"]) {
        sshagent(credentials: [env.SSH_CREDENTIALS_ID]) {
            body()
        }
    }
}

pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
        timestamps()
    }

    environment {
        DOCKER_HUB_CREDENTIALS_ID = 'dockerhub-cred'
        DOCKER_REPO               = 'poorijak556/aws-kc'
        APP_NAME                  = 'aws-kc'
        HOST_PORT                 = '3000'
        SSH_CREDENTIALS_ID        = 'remote-deploy-aws-kc'
        REMOTE_USER               = 'deploy'
        REMOTE_HOST_IP            = '192.168.1.72'
        DEPLOY_HOST_ENTRY         = '192.168.1.72 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBYTu3/WzIkv2YWUkd5Ls5ktC0bAxbBdoLJAJQrG7i+T'
    }

    parameters {
        choice(name: 'ACTION', choices: ['Build & Deploy', 'Rollback'], description: 'เลือก Action ที่ต้องการ')
        string(name: 'ROLLBACK_TAG', defaultValue: '', description: 'Docker image tag สำหรับ Rollback เช่น Git commit hash')
    }

    stages {
        stage('Checkout') {
            when { expression { params.ACTION == 'Build & Deploy' } }
            steps {
                checkout scm
            }
        }

        stage('Build & Push Docker Image') {
            options { retry(3) }
            when { expression { params.ACTION == 'Build & Deploy' } }
            steps {
                script {
                    env.IMAGE_TAG = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()

                    docker.withRegistry('https://index.docker.io/v1/', env.DOCKER_HUB_CREDENTIALS_ID) {
                        def image = docker.build("${env.DOCKER_REPO}:${env.IMAGE_TAG}", '.')
                        image.push()
                        image.push('latest')
                    }
                }
            }
        }

        stage('Select Rollback Image') {
            when { expression { params.ACTION == 'Rollback' } }
            steps {
                script {
                    def tag = params.ROLLBACK_TAG.trim()
                    if (!(tag ==~ /[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}/)) {
                        error 'กรุณาระบุ Docker image tag ที่ถูกต้องใน ROLLBACK_TAG'
                    }
                    env.IMAGE_TAG = tag
                }
            }
        }

        stage('Deploy to Server') {
            steps {
                withDeploySsh {
                    sh '''
                        |ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o GlobalKnownHostsFile=/dev/null \\
                        |    -o 'UserKnownHostsFile="'"$DEPLOY_KNOWN_HOSTS"'"' "$REMOTE_USER@$REMOTE_HOST_IP" \\
                        |    sh -se -- "$DOCKER_REPO:$IMAGE_TAG" "$APP_NAME" "$HOST_PORT" <<'REMOTE'
                        |image=$1
                        |app=$2
                        |port=$3
                        |
                        |docker pull "$image"
                        |if docker container inspect "$app" >/dev/null 2>&1; then
                        |    docker stop "$app"
                        |    docker rm "$app"
                        |fi
                        |docker run -d --name "$app" -p "127.0.0.1:$port:3000" \\
                        |    -e TZ=Asia/Bangkok --restart unless-stopped "$image"
                        |REMOTE
                    '''.stripMargin()
                }
            }
        }

        stage('Health Check') {
            steps {
                withDeploySsh {
                    sh '''
                        |ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o GlobalKnownHostsFile=/dev/null \\
                        |    -o 'UserKnownHostsFile="'"$DEPLOY_KNOWN_HOSTS"'"' "$REMOTE_USER@$REMOTE_HOST_IP" \\
                        |    curl --retry 5 --retry-delay 3 --retry-connrefused -fsS \\
                        |    --max-time 10 "http://127.0.0.1:$HOST_PORT/" > /dev/null
                    '''.stripMargin()
                }
            }
        }
    }

    post {
        success {
            script {
                def stageName = params.ACTION == 'Rollback' ? 'Rollback' : 'Deploy to Server'
                sendNotificationToN8n('success', stageName)
            }
        }
        failure {
            sendNotificationToN8n('failed', 'Pipeline Failed')
        }
        cleanup {
            script {
                if (params.ACTION == 'Build & Deploy' && env.IMAGE_TAG) {
                    sh 'docker image rm "$DOCKER_REPO:$IMAGE_TAG" "$DOCKER_REPO:latest" || true'
                }
                cleanWs()
            }
        }
    }
}
