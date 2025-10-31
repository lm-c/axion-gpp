import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * GET /health
 * Health check básico
 */
router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'gpp-backend',
    version: '1.0.0'
  });
});

/**
 * GET /health/ready
 * Readiness probe - verifica se o serviço está pronto para receber tráfego
 */
router.get('/ready', async (req: express.Request, res: express.Response) => {
  try {
    // Verificar conexão com o banco de dados
    await prisma.$queryRaw`SELECT 1`;
    
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'connected'
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'disconnected'
      },
      error: 'Database connection failed'
    });
    return;
  }
});

/**
 * GET /health/live
 * Liveness probe - verifica se o serviço está vivo
 */
router.get('/live', (req: express.Request, res: express.Response) => {
  // Verificar uso de memória
  const memoryUsage = process.memoryUsage();
  const memoryLimitMB = 512; // Limite de 512MB
  const memoryUsageMB = memoryUsage.heapUsed / 1024 / 1024;
  const memoryUsagePercent = (memoryUsageMB / memoryLimitMB) * 100;

  // Verificar se o uso de memória está dentro do limite aceitável (90%)
  if (memoryUsagePercent > 90) {
    res.status(503).json({
      status: 'critical',
      timestamp: new Date().toISOString(),
      checks: {
        memory: {
          status: 'critical',
          usage: `${memoryUsageMB.toFixed(2)}MB`,
          limit: `${memoryLimitMB}MB`,
          percent: `${memoryUsagePercent.toFixed(2)}%`
        }
      }
    });
    return;
  }

  res.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    checks: {
      memory: {
        status: 'healthy',
        usage: `${memoryUsageMB.toFixed(2)}MB`,
        limit: `${memoryLimitMB}MB`,
        percent: `${memoryUsagePercent.toFixed(2)}%`
      }
    }
  });
});

/**
 * GET /health/dependencies
 * Verifica dependências externas
 */
router.get('/dependencies', async (req, res) => {
  const checks: any = {};
  let overallStatus = 'healthy';

  try {
    // Verificar banco de dados
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbResponseTime = Date.now() - startTime;

    checks.database = {
      status: 'connected',
      responseTime: `${dbResponseTime}ms`
    };

    if (dbResponseTime > 1000) {
      checks.database.status = 'slow';
      overallStatus = 'degraded';
    }
  } catch (error) {
    checks.database = {
      status: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
    overallStatus = 'unhealthy';
  }

  res.status(overallStatus === 'unhealthy' ? 503 : 200).json({
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks
  });
});

/**
 * GET /health/metrics
 * Métricas detalhadas do sistema
 */
router.get('/metrics', (req, res) => {
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    metrics: {
      memory: {
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)}MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)}MB`
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system
      },
      process: {
        pid: process.pid,
        version: process.version,
        platform: process.platform,
        uptime: process.uptime()
      },
      environment: {
        nodeEnv: process.env.NODE_ENV || 'development',
        port: process.env.PORT || 3333
      }
    }
  });
});

export default router;