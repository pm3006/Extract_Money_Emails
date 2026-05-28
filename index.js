const fs = require('fs');
const { simpleParser } = require('mailparser');

async function main() {

    const raw =
        fs.readFileSync(
            'Tarjeta AI.mbox',
            'utf8'
        );

    // Separar correos
    const messages =
        raw.split('\nFrom ');

    const results = [];

    for (const msg of messages) {

        try {

            // Ignorar basura vacía
            if (msg.trim().length < 50)
                continue;

            const parsed =
                await simpleParser(msg);

            const subject =
                parsed.subject || '';

            const text =
                parsed.text ||
                parsed.html ||
                '';

            console.log('\n================');
            console.log(subject);

            // Extraer monto
            const amountMatch =
                text.match(
                    /CRC\s?([\d,]+\.\d{2})/
                );

            // Extraer fecha y hora
            const dateMatch =
                subject.match(
                    /(\d{2}-\d{2}-\d{4}) - (\d{2}:\d{2})/
                );

            // Extraer comercio
            const businessMatch =
                subject.match(
                    /Notificación de transacción (.+?) \d{2}-\d{2}-\d{4}/
                );

           
           // Extraer últimos 4 dígitos tarjeta
            const cardMatch =
                text.match(
                    /(?:terminada en|finaliza en|\*{4}\s?)(\d{4})/i
                );
           
                const result = {

                    comercio:
                        businessMatch
                            ? businessMatch[1].trim()
                            : '',

                    fecha:
                        dateMatch
                            ? dateMatch[1]
                            : '',

                    hora:
                        dateMatch
                            ? dateMatch[2]
                            : '',

                    monto:
                        amountMatch
                            ? amountMatch[1]
                            : '',

                    moneda:
                        amountMatch
                            ? 'CRC'
                            : '',

                    tarjeta:
                        cardMatch
                            ? cardMatch[1]
                            : ''

                };

            console.log(result);

            results.push(result);

        } catch (err) {

            console.log(
                'Error:',
                err.message
            );

        }

    }

    // Crear CSV
    let csv =
    'comercio,fecha,hora,monto,moneda,tarjeta\n';

    results.forEach(r => {

        csv +=
`${r.comercio},${r.fecha},${r.hora},${r.monto},${r.moneda},${r.tarjeta}\n`;

    });

    fs.writeFileSync(
        'transacciones.csv',
        csv
    );

    console.log('\nCSV generado!');

}

main();