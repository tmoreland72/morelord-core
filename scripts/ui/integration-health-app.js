import {FindingsReportApp} from './findings-report-app.js';
import {scanIntegrationHealth} from '../services/integration-health.js';
export class IntegrationHealthApp extends FindingsReportApp{
 constructor(){super({id:'morelord-core-integration-health',title:'Integration Health',description:'Inspect integrations and review targeted fixes. Changes require explicit confirmation.',defaultFilter:'issues',prepareRepair:reference=>game.modules.get('morelord-core').api.health.prepare(reference),openFinding:reference=>game.modules.get('morelord-core').api.health.openFinding(reference),scan:scanIntegrationHealth,documentation:()=>game.modules.get('morelord-core').api.ui.documentation.open('morelord-core')});}
}
