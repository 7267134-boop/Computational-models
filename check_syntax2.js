const fs = require('fs');

const files = [
    'sim7_6_dynamic_programming.js',
    'sim7_7_conp_witness.js',
    'sim7_8_3color_gadget.js',
    'sim7_9_bounded_ntm.js',
    'sim7_10_tqbf_gladiators.js'
];

for (const file of files) {
    const path = './simulations/' + file;
    const code = fs.readFileSync(path, 'utf8');
    try {
        new Function(code);
        console.log(file + ' OK');
    } catch (e) {
        console.log(file + ' ERROR: ' + e.message);
    }
}
