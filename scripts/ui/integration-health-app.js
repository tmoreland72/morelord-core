import {FindingsReportApp} from './findings-report-app.js';
import {scanIntegrationHealth} from '../services/integration-health.js';
export class IntegrationHealthApp extends FindingsReportApp{
 constructor(){super({id:'morelord-core-integration-health',title:'Integration Health',description:'Read-only checks of active Morelord Tools dependencies, runtime APIs, configured sources, and stored document references.',scan:scanIntegrationHealth,documentation:()=>game.modules.get('morelord-core').api.ui.documentation.open('morelord-core')});}
}
