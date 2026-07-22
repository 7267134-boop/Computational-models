const fs = require('fs');
const path = require('path');

const mod5Path = path.join(__dirname, 'module_5_decidability.html');
const mod6Path = path.join(__dirname, 'module_6_reductions.html');

let mod5 = fs.readFileSync(mod5Path, 'utf8');
let mod6 = fs.readFileSync(mod6Path, 'utf8');

// Mapping of wrapper IDs to the new init function names
const wrapperToFunc = {
    'sim-wrapper-5-1-1': 'initSim_sim5_1_eq_dfa',
    'sim-wrapper-5-1-2': 'initSim_sim5_1_brute_force',
    'sim-wrapper-5-2-1': 'initSim_sim5_2_acfg',
    'sim-wrapper-5-2-2': 'initSim_sim5_2_ecfg',
    'sim-wrapper-5-2-3': 'initSim_sim5_2_eq_cfg',
    'sim-wrapper-5-3-1': 'initSim_sim5_3_atm_paradox',
    'sim-wrapper-5-3-2': 'initSim_sim5_3_break_diag',
    'sim-wrapper-5-4-1': 'initSim_sim5_4_dovetailing',
    'sim-wrapper-5-4-2': 'initSim_sim5_4_closure_factory',
    
    'sim-wrapper-6-1': 'initSim_sim6_1_reduction_forge',
    'sim-wrapper-6-1-2': 'initSim_sim6_1_embedded_machine',
    'sim-wrapper-6-2': 'initSim_sim6_2_rice_analyzer',
    'sim-wrapper-6-2-2': 'initSim_sim6_2_rice_sandbox',
    'sim-wrapper-6-3': 'initSim_sim6_3_pcp_bridge',
    'sim-wrapper-6-3-2': 'initSim_sim6_3_mpcp_interleaving',
    'sim-wrapper-6-4-1': 'initSim_sim6_4_lba_loop',
    'sim-wrapper-6-4-2': 'initSim_sim6_4_all_cfg',
    'sim-wrapper-6-4-3': 'initSim_sim6_4_invalid_history',
    'sim-wrapper-6-4-4': 'initSim_sim6_4_lba_graph'
};

function replaceInContent(content) {
    let replacedCount = 0;
    for (const [wrapperId, funcName] of Object.entries(wrapperToFunc)) {
        // Find onclick="openSingleSim('sim-wrapper-5-1-1', '...');"
        // And replace it with onclick="openSingleSim('sim-wrapper-5-1-1', '...'); setTimeout(function(){ if(typeof funcName === 'function') funcName(); }, 100);"
        // We use a regex to match the onclick exactly.
        const regex = new RegExp(`onclick="openSingleSim\\('${wrapperId}',\\s*'([^']+)'\\)(;?)"`, 'g');
        content = content.replace(regex, (match, title) => {
            replacedCount++;
            return `onclick="openSingleSim('${wrapperId}', '${title}'); setTimeout(function(){ if(typeof ${funcName} === 'function') ${funcName}(); }, 100);"`;
        });
        
        // Also catch cases where there might be double quotes inside single quotes or something
        // just in case.
    }
    console.log("Replaced", replacedCount, "handlers.");
    return content;
}

console.log("Processing Module 5...");
fs.writeFileSync(mod5Path, replaceInContent(mod5));
console.log("Processing Module 6...");
fs.writeFileSync(mod6Path, replaceInContent(mod6));
