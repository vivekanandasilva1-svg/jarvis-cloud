// Confere a lista de lancamentos da conciliacao, com dados ficticios. Rodar: node scripts/teste-lancamentos.mjs
import assert from 'node:assert/strict';
import { montarLancamentos } from '../src/financeiroDigital.js';
const b = { AtomicDate: 20261005, Amount: 10 };
const l = montarLancamentos([{ ...b, id: 1, PostType: 'RECEIVED', EntryType: 'PATIENT_PAYMENT', Description: 'Pagamento de Tratamento', PaymentForm_CharacteristicId: 77, PatientName: ' FULANA  TESTE ' }, { ...b, id: 2, PostType: 'EXPENSES', PaymentFormId: 77, PaidBookEntryDescription: 'AGUA', Category: 'AGUA' }, { ...b, id: 3, PostType: 'EXPENSES', PaymentFormId: 5, Description: 'LUZ', StatementPostId: 9 }, { ...b, id: 4, PostType: 'REVENUE' }, { ...b, id: 5, PostType: 'EXPENSES', Amount: 0 }]);
assert.equal(l.length, 3); assert.equal(l[0].quem, 'FULANA TESTE'); assert.deepEqual([l[0].forma, l[1].forma, l[2].forma], ['dinheiro', 'dinheiro', 'conta']); assert.equal(l[2].extrato, '9'); assert.deepEqual([l[0].conciliado, l[2].conciliado], [false, true]); assert.equal(l[0].dia, '2026-10-05'); console.log('ok');
