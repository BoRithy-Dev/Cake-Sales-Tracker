 const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const K = 'cst1', SZ = { S: 'តូច (Small)', M: 'មធ្យម (Medium)', L: 'ធំ (Large)' };
        const uid = () => Math.random().toString(36).slice(2, 9);
        const def = () => ({
            prices: { S: 5, M: 10, L: 18 }, sales: [], cats: [
                { id: 'c1', name: 'មួក', items: [{ id: uid(), name: 'មួកកំណើត', price: 0.5 }, { id: uid(), name: 'មួកព្រះអង្គម្ចាស់', price: 1 }] },
                { id: 'c2', name: 'ទាន', items: [{ id: uid(), name: 'ទៀនធម្មតា', price: 0.5 }, { id: uid(), name: 'ទៀនលេខ', price: 1 }] },
                { id: 'c3', name: 'កាំជ្រូច', items: [{ id: uid(), name: 'កាំជ្រូចតូច', price: 1.5 }] },
                { id: 'c4', name: 'ផ្កា', items: [{ id: uid(), name: 'ផ្កាស្រស់', price: 2 }, { id: uid(), name: 'ផ្កាក្រែម', price: 1.5 }] }]
        });
        let S; try { S = JSON.parse(localStorage.getItem(K)) } catch (e) { }
        if (!S || !S.prices) S = def();
        const save = () => { try { localStorage.setItem(K, JSON.stringify(S)) } catch (e) { } };
        const pad = n => String(n).padStart(2, '0');
        const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
        const $ = s => document.querySelector(s);
        const money = n => '$' + (Math.round(n * 100) / 100).toFixed(2);
        let tab = 'sales', date = today(), month = today().slice(0, 7), editId = null;
        let d = { size: 'M', qty: 1, tops: {}, mode: 'auto', manual: '' };
        try { const t = window.Telegram && Telegram.WebApp; if (t) { t.ready(); t.expand() } } catch (e) { }

        const topSum = () => Object.values(d.tops).reduce((a, t) => a + t.p, 0);
        const base = () => d.size === 'N' ? 0 : S.prices[d.size];
        const unit = () => d.mode === 'auto' ? base() + topSum() : (parseFloat(d.manual) || 0);
        const total = () => unit() * (d.qty || 0);

        function nav() {
            $('#nav').innerHTML = [['sales', '🧁 លក់'], ['price', '🏷️ តម្លៃ'], ['report', '📊 របាយការណ៍']]
                .map(([k, l]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('');
        }
        function salesView() {
            const day = S.sales.filter(s => s.date === date);
            const cakes = day.filter(s => s.size !== 'N').reduce((a, s) => a + s.qty, 0), rev = day.reduce((a, s) => a + s.total, 0);
            const seg = (a, items, cur) => `<div class="row seg">${items.map(([k, l]) => `<button data-a="${a}" data-v="${k}" class="${cur === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
            const tops = S.cats.map(c => `<div style="margin-top:8px"><div class="mut">${esc(c.name)}</div><div class="row" style="margin-top:4px">${c.items.length ? c.items.map(i => `<button class="chip ${d.tops[i.id] ? 'on' : ''}" data-a="top" data-v="${c.id}|${i.id}">${esc(i.name)} +${money(i.price)}</button>`).join('') : '<span class="mut">មិនទាន់មានទេ</span>'}</div></div>`).join('');
            return `<div class="card"><div class="row sp"><input type="date" id="date" value="${date}" data-i="date"><div style="text-align:right"><div class="big">${money(rev)}</div><div class="mut">${cakes} នំ​ក្នុងថ្ងៃនេះ</div></div></div></div>
 <div class="card"><h2>កត់ត្រាការលក់</h2>
 ${seg('size', Object.entries(SZ).map(([k, v]) => [k, v.split(' ')[0]]).concat([['N', 'គ្មាននំ']]), d.size)}
 <div class="row sp" style="margin-top:10px"><span>ចំនួន</span><div class="row"><button data-a="qty" data-v="-1">−</button><input type="number" min="1" id="qty" value="${d.qty}" data-i="qty" style="width:70px;text-align:center"><button data-a="qty" data-v="1">+</button></div></div>
 <div style="margin-top:10px">${seg('mode', [['auto', 'ស្វ័យប្រវត្តិ'], ['manual', 'កម្មង់']], d.mode)}</div>
 ${d.mode === 'manual' ? `<div class="row sp" style="margin-top:10px"><span>តម្លៃក្នុង១នំ ($)</span><input type="number" step="0.01" min="0" id="man" value="${esc(d.manual)}" data-i="manual" placeholder="${(base() + topSum()).toFixed(2)}"></div>` : ''}
 <h2 style="margin-top:12px">គ្រឿងតុបតែង</h2>${tops}
 <div class="row sp" style="margin:12px 0"><span class="mut">តម្លៃ១នំ: <b id="un">${money(unit())}</b></span><span>សរុប <b class="big" id="tot">${money(total())}</b></span></div>
 <button class="cta" data-a="add">បន្ថែមការលក់</button></div>
 <div class="card"><h2>បញ្ជីលក់ថ្ងៃនេះ</h2>${day.length ? day.slice().reverse().map(s => `<div class="item"><div><b>${s.size === 'N' ? 'គ្រឿងតុបតែងប៉ុណ្ណោះ' : SZ[s.size].split(' ')[0]} × ${s.qty}</b> <span class="mut">${s.mode === 'auto' ? 'Auto' : 'Manual'}</span><div class="mut">${s.tops.length ? s.tops.map(t => esc(t.n)).join(', ') : 'គ្មានគ្រឿងតុបតែង'}</div></div><div class="row"><b>${money(s.total)}</b><button class="del" data-a="edit" data-v="${s.id}">${editId === s.id ? 'រួចរាល់' : '＋ គ្រឿង'}</button><button class="del" data-a="del" data-v="${s.id}" aria-label="លុប">✕</button></div>${editId === s.id ? editPanel(s) : ''}</div>`).join('') : '<div class="mut">មិនទាន់មានការលក់ក្នុងថ្ងៃនេះទេ។ បន្ថែមការលក់ដំបូងខាងលើ។</div>'}</div>`;
        }
        function editPanel(s) {
            return '<div style="width:100%">' + S.cats.map(c => '<div class="mut">' + esc(c.name) + '</div><div class="row" style="margin-bottom:6px">' + c.items.map(i => { const on = s.tops.some(t => t.id === i.id || (!t.id && t.n === i.name)); return '<button class="chip ' + (on ? 'on' : '') + '" data-a="etop" data-v="' + s.id + '|' + c.id + '|' + i.id + '">' + esc(i.name) + ' +' + money(i.price) + '</button>' }).join('') + '</div>').join('') + '</div>';
        }
        function priceView() {
            return `<div class="card"><h2>តម្លៃនំតាមទំហំ ($)</h2>${Object.entries(SZ).map(([k, v]) => `<div class="row sp item"><span>${v}</span><input type="number" step="0.5" min="0" value="${S.prices[k]}" data-i="price" data-k="${k}"></div>`).join('')}</div>
 ${S.cats.map(c => `<div class="card"><div class="row sp"><h2>${esc(c.name)}</h2><button class="del" data-a="delcat" data-v="${c.id}">លុបប្រភេទ</button></div>${c.items.map(i => `<div class="row sp item"><span>${esc(i.name)}</span><span class="row"><b>${money(i.price)}</b><button class="del" data-a="delitem" data-v="${c.id}|${i.id}" aria-label="លុប">✕</button></span></div>`).join('') || '<div class="mut">គ្មានទេ</div>'}</div>`).join('')}
 <div class="card"><h2>បន្ថែមគ្រឿងតុបតែង</h2><div class="row"><select id="nc">${S.cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><input id="nn" placeholder="ឈ្មោះ" style="flex:1"><input type="number" step="0.1" min="0" id="np" placeholder="$" style="width:80px"></div><button class="cta" style="margin-top:10px" data-a="additem">បន្ថែមគ្រឿងតុបតែង</button></div>
 <div class="card"><h2>បន្ថែមប្រភេទថ្មី</h2><div class="row"><input id="ncat" placeholder="ឧ. ក្រែម" style="flex:1"><button data-a="addcat">បន្ថែម</button></div></div>
 <div class="card"><h2>Backup ទិន្នន័យ</h2><div class="mut">Export ទាញយកជា JSON (ហើយ copy ទៅ clipboard)។ Import ដោយជ្រើសឯកសារ ឬបិទភ្ជាប់ JSON ក្នុងប្រអប់។</div><textarea id="bk" rows="5" style="width:100%;margin-top:8px;background:var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:10px;padding:8px;font:12px monospace"></textarea><input type="file" id="bkf" accept=".json,application/json" style="margin-top:8px;width:100%"><div class="row" style="margin-top:8px"><button data-a="export" style="flex:1">⬇️ Export</button><button data-a="import" style="flex:1">⬆️ Import</button></div><div class="mut" id="bkmsg"></div></div>`;
        }
        function reportView() {
            const ms = S.sales.filter(s => s.date.startsWith(month));
            const rev = ms.reduce((a, s) => a + s.total, 0), cakes = ms.filter(s => s.size !== 'N').reduce((a, s) => a + s.qty, 0);
            const bySize = { S: [0, 0], M: [0, 0], L: [0, 0], N: [0, 0] }, byTop = {}, byDay = {};
            ms.forEach(s => {
                bySize[s.size][0] += s.qty; bySize[s.size][1] += s.total; byDay[s.date] = (byDay[s.date] || 0) + s.total;
                s.tops.forEach(t => { byTop[t.n] = (byTop[t.n] || 0) + s.qty })
            });
            const days = Object.keys(byDay).sort(), mx = Math.max(1, ...days.map(k => byDay[k]));
            const tops = Object.entries(byTop).sort((a, b) => b[1] - a[1]);
            return `<div class="card"><input type="month" value="${month}" data-i="month"><div class="row sp" style="margin-top:10px"><div><div class="mut">ចំណូលសរុប</div><div class="big">${money(rev)}</div></div><div style="text-align:right"><div class="mut">នំលក់បាន</div><div class="big">${cakes}</div></div></div><div class="mut">មធ្យមក្នុងមួយថ្ងៃ: ${days.length ? money(rev / days.length) : '$0.00'}</div></div>
 <div class="card"><h2>តាមទំហំ</h2>${Object.entries({ ...SZ, N: 'គ្រឿងតុបតែងប៉ុណ្ណោះ (គ្មាននំ)' }).map(([k, v]) => `<div class="row sp item"><span>${v}</span><span><b>${bySize[k][0]}</b> នំ · ${money(bySize[k][1])}</span></div>`).join('')}</div>
 <div class="card"><h2>គ្រឿងតុបតែងដែលប្រើ</h2>${tops.length ? tops.map(([n, c]) => `<div class="row sp item"><span>${esc(n)}</span><b>${c}</b></div>`).join('') : '<div class="mut">មិនទាន់មានទិន្នន័យ។</div>'}</div>
 <div class="card"><h2>ចំណូលប្រចាំថ្ងៃ</h2>${days.length ? days.map(k => `<div style="margin:6px 0"><div class="row sp mut"><span>${k.slice(8)}</span><span>${money(byDay[k])}</span></div><div class="bar" style="width:${byDay[k] / mx * 100}%"></div></div>`).join('') : '<div class="mut">មិនទាន់មានការលក់ក្នុងខែនេះទេ។</div>'}</div>`;
        }
        function render() { nav(); $('#app').innerHTML = tab === 'sales' ? salesView() : tab === 'price' ? priceView() : reportView() }

        document.addEventListener('click', e => {
            const b = e.target.closest('[data-a]'); if (!b) return;
            const a = b.dataset.a, v = b.dataset.v;
            if (a === 'tab') tab = v;
            else if (a === 'size') d.size = v;
            else if (a === 'mode') d.mode = v;
            else if (a === 'qty') d.qty = Math.max(1, (parseInt(d.qty) || 1) + parseInt(v));
            else if (a === 'top') { const [c, i] = v.split('|'); const it = S.cats.find(x => x.id === c).items.find(x => x.id === i); d.tops[i] ? delete d.tops[i] : d.tops[i] = { id: i, n: it.name, p: it.price } }
            else if (a === 'add') {
                const u = unit(); if (!(d.qty > 0) || (d.mode === 'manual' && !(u > 0)) || (d.size === 'N' && !Object.keys(d.tops).length)) { alert('សូមបញ្ចូលចំនួន និងតម្លៃឲ្យត្រឹមត្រូវ'); return }
                S.sales.push({ id: uid(), date, size: d.size, qty: parseInt(d.qty), tops: Object.values(d.tops).map(t => ({ id: t.id, n: t.n, p: t.p })), mode: d.mode, unit: u, total: u * d.qty });
                d.tops = {}; d.qty = 1; d.manual = ''; save()
            }
            else if (a === 'del') { S.sales = S.sales.filter(s => s.id !== v); save() }
            else if (a === 'edit') { editId = editId === v ? null : v }
            else if (a === 'etop') { const [sid, c, i] = v.split('|'); const s = S.sales.find(x => x.id === sid); const it = S.cats.find(x => x.id === c).items.find(x => x.id === i); const k = s.tops.findIndex(t => t.id === i || (!t.id && t.n === it.name)); if (k >= 0) { s.unit -= s.tops[k].p; s.tops.splice(k, 1) } else { s.tops.push({ id: i, n: it.name, p: it.price }); s.unit += it.price } s.unit = Math.round(s.unit * 100) / 100; s.total = s.unit * s.qty; save() }
            else if (a === 'delcat') { if (!confirm('លុបប្រភេទនេះ?')) return; S.cats = S.cats.filter(c => c.id !== v); save() }
            else if (a === 'delitem') { const [c, i] = v.split('|'); const cat = S.cats.find(x => x.id === c); cat.items = cat.items.filter(x => x.id !== i); delete d.tops[i]; save() }
            else if (a === 'additem') {
                const n = $('#nn').value.trim(), p = parseFloat($('#np').value); if (!n || !(p >= 0)) { alert('សូមបញ្ចូលឈ្មោះ និងតម្លៃ'); return }
                S.cats.find(x => x.id === $('#nc').value).items.push({ id: uid(), name: n, price: p }); save()
            }
            else if (a === 'addcat') { const n = $('#ncat').value.trim(); if (!n) return; S.cats.push({ id: uid(), name: n, items: [] }); save() }
            else if (a === 'export') { const j = JSON.stringify(S, null, 1); $('#bk').value = j; try { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([j], { type: 'application/json' })); l.download = 'cake-sales-backup-' + today() + '.json'; document.body.appendChild(l); l.click(); l.remove() } catch (x) { } try { navigator.clipboard.writeText(j) } catch (x) { } $('#bkmsg').textContent = 'បាន Export ហើយ។ ទិន្នន័យក៏ស្ថិតក្នុងប្រអប់ខាងលើដែរ សូម copy រក្សាទុក។'; return }
            else if (a === 'import') { try { const o = JSON.parse($('#bk').value); if (!o || !o.prices || !Array.isArray(o.sales) || !Array.isArray(o.cats)) throw 0; if (!confirm('ជំនួសទិន្នន័យបច្ចុប្បន្នទាំងអស់?')) return; S = o; d.tops = {}; save() } catch (x) { alert('ទិន្នន័យ JSON មិនត្រឹមត្រូវ'); return } }
            render();
        });
        document.addEventListener('change', e => { if (e.target.id === 'bkf' && e.target.files[0]) { e.target.files[0].text().then(t => { $('#bk').value = t }) } });
        document.addEventListener('input', e => {
            const i = e.target.dataset.i; if (!i) return;
            const v = e.target.value;
            if (i === 'qty' || i === 'manual') { if (i === 'qty') d.qty = parseInt(v) || 0; else d.manual = v; $('#tot').textContent = money(total()); $('#un').textContent = money(unit()) }
            else if (i === 'price') { S.prices[e.target.dataset.k] = parseFloat(v) || 0; save() }
            else if (i === 'date') { if (v) { date = v; render() } }
            else if (i === 'month') { if (v) { month = v; render() } }
        });
        render();