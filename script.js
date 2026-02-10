document.addEventListener('DOMContentLoaded', () => {
    const paperContainer = document.getElementById('paper-container');
    const toggleFooter = document.getElementById('toggle-footer');
    const toggleSeal = document.getElementById('toggle-seal');
    const toggleCustomSeal = document.getElementById('toggle-custom-seal');
    const sealConfigToggle = document.getElementById('seal-config-toggle');
    const sealCustomFields = document.getElementById('seal-custom-fields');
    
    const footerFields = document.getElementById('footer-fields');
    const btnExportPdf = document.getElementById('btn-export-pdf');

    const inputs = {
        header: document.getElementById('input-header'),
        serial: document.getElementById('input-serial'),
        urgency: document.getElementById('input-urgency'),
        docNo: document.getElementById('input-doc-no'),
        title: document.getElementById('input-title'),
        receiver: document.getElementById('input-receiver'),
        content: document.getElementById('input-content'),
        signer: document.getElementById('input-signer'),
        date: document.getElementById('input-date'),
        copyTo: document.getElementById('input-copy-to'),
        printOffice: document.getElementById('input-print-office'),
        printDate: document.getElementById('input-print-date'),
        sealText: document.getElementById('input-seal-text'),
        sealFontSize: document.getElementById('input-seal-font-size'),
        sealStarSize: document.getElementById('input-seal-star-size')
    };

    const defaults = {
        header: '中共中央办公厅文件',
        serial: '000001',
        urgency: '特急',
        docNo: '中办发〔2024〕1号',
        title: '关于进一步规范党政机关公文格式的通知',
        receiver: '各省、自治区、直辖市党委，中央各部委：',
        content: '为推进党政机关公文处理工作科学化、制度化、规范化，现就进一步贯彻执行《党政机关公文格式》国家标准（GB/T 9704-2012）有关事项通知如下：\n\n一、高度重视公文格式规范化工作。各级党政机关要充分认识公文格式规范化的重要意义，将其作为提高机关工作效率、维护党和国家形象的重要举措来抓。\n\n二、严格执行国家标准。公文用纸幅面采用A4型，其成品幅面尺寸为210mm×297mm。版心尺寸为156mm×225mm。页码一般用4号半角阿拉伯数字，编排在版心下边缘之下。\n\n三、加强监督检查。各单位要定期对发出的公文进行质量检查，重点检查格式是否标准、排版是否规范。对格式不符合要求的公文，应当予以退回并责令纠正。',
        signer: '中共中央办公厅',
        date: '2024年2月10日',
        copyTo: '中央办公厅，国务院办公厅。',
        printOffice: '中共中央办公厅秘书局',
        printDate: '2024年2月10日印发'
    };

    // 初始化
    Object.keys(defaults).forEach(key => {
        if (inputs[key]) inputs[key].value = defaults[key];
    });

    // 监听输入
    Object.values(inputs).forEach(input => {
        input.addEventListener('input', render);
    });

    toggleFooter.addEventListener('change', () => {
        footerFields.style.display = toggleFooter.checked ? 'block' : 'none';
        render();
    });

    toggleSeal.addEventListener('change', () => {
        sealConfigToggle.style.display = toggleSeal.checked ? 'block' : 'none';
        if (!toggleSeal.checked) {
            sealCustomFields.style.display = 'none';
            toggleCustomSeal.checked = false;
        }
        render();
    });

    toggleCustomSeal.addEventListener('change', () => {
        sealCustomFields.style.display = toggleCustomSeal.checked ? 'block' : 'none';
        render();
    });

    inputs.sealFontSize.addEventListener('input', (e) => {
        document.getElementById('val-seal-font-size').textContent = e.target.value + 'px';
        render();
    });

    inputs.sealStarSize.addEventListener('input', (e) => {
        document.getElementById('val-seal-star-size').textContent = e.target.value;
        render();
    });

    // 渲染逻辑
    function render() {
        paperContainer.innerHTML = '';
        
        // 创建第一页
        let currentPageIndex = 1;
        let currentPage = createPage(currentPageIndex);
        paperContainer.appendChild(currentPage);

        const bodySection = currentPage.querySelector('.body-section');
        
        // 1. 渲染标题
        const titleEl = document.createElement('h2');
        titleEl.className = 'doc-title';
        titleEl.textContent = inputs.title.value;
        bodySection.appendChild(titleEl);

        // 2. 渲染主送机关
        if (inputs.receiver.value) {
            const receiverEl = document.createElement('div');
            receiverEl.className = 'doc-receiver';
            receiverEl.textContent = inputs.receiver.value;
            bodySection.appendChild(receiverEl);
        }

        // 3. 渲染正文内容 (处理分页)
        const contentLines = inputs.content.value.split('\n');
        contentLines.forEach(line => {
            if (line.trim() === '') {
                bodySection.appendChild(document.createElement('br'));
                return;
            }
            const p = document.createElement('p');
            p.className = 'doc-content';
            p.textContent = line;
            bodySection.appendChild(p);

            // 检查溢出
            if (isOverflow(currentPage)) {
                // 如果当前段落导致溢出，将其移动到新页面
                bodySection.removeChild(p);
                currentPageIndex++;
                currentPage = createPage(currentPageIndex, false); // 续页不带版头
                paperContainer.appendChild(currentPage);
                const nextBody = currentPage.querySelector('.body-section');
                nextBody.appendChild(p);
            }
        });

        // 4. 渲染署名和日期
        const sigSection = document.createElement('div');
        sigSection.className = `signature-section ${toggleSeal.checked ? 'signature-with-seal' : ''}`;
        
        let sigHtml = `<div class="doc-signer">${inputs.signer.value}</div>`;
        
        if (toggleSeal.checked) {
            const sealText = (toggleCustomSeal.checked && inputs.sealText.value) ? inputs.sealText.value : inputs.signer.value;
            const sealOptions = {
                fontSize: toggleCustomSeal.checked ? parseInt(inputs.sealFontSize.value) : null,
                starScale: toggleCustomSeal.checked ? parseFloat(inputs.sealStarSize.value) : 1.0
            };
            
            sigHtml += `
                <div class="seal-container">
                    ${generateSealSVG(sealText, sealOptions)}
                </div>
                <div class="doc-date date-under-seal">${inputs.date.value}</div>
            `;
        } else {
            sigHtml += `<div class="doc-date">${inputs.date.value}</div>`;
        }
        
        sigSection.innerHTML = sigHtml;
        
        // 检查署名是否溢出
        const activeBody = paperContainer.lastElementChild.querySelector('.body-section');
        activeBody.appendChild(sigSection);
        if (isOverflow(paperContainer.lastElementChild)) {
            activeBody.removeChild(sigSection);
            currentPageIndex++;
            currentPage = createPage(currentPageIndex, false);
            paperContainer.appendChild(currentPage);
            currentPage.querySelector('.body-section').appendChild(sigSection);
        }

        // 5. 渲染版记 (仅在最后一页底部)
        if (toggleFooter.checked) {
            const footer = document.createElement('div');
            footer.className = 'footer-section';
            footer.innerHTML = `
                <div class="copy-to">抄送：<span>${inputs.copyTo.value}</span></div>
                <div class="print-info">
                    <div>${inputs.printOffice.value}</div>
                    <div>${inputs.printDate.value}</div>
                </div>
            `;
            paperContainer.lastElementChild.appendChild(footer);
            
            // 如果版记导致最后一页溢出，则再开一页专门放版记
            if (isOverflow(paperContainer.lastElementChild)) {
                paperContainer.lastElementChild.removeChild(footer);
                currentPageIndex++;
                currentPage = createPage(currentPageIndex, false);
                paperContainer.appendChild(currentPage);
                currentPage.appendChild(footer);
            }
        }
    }

    function createPage(index, isFirst = true) {
        const page = document.createElement('div');
        page.className = 'page';
        page.id = `page-${index}`;

        let html = '';
        if (isFirst) {
            html += `
                <div class="header-section">
                    <div class="top-meta flex justify-between">
                        <div class="serial-number">${inputs.serial.value}</div>
                        <div class="urgency">${inputs.urgency.value}</div>
                    </div>
                    <div class="red-head-title">${inputs.header.value}</div>
                    <div class="red-line-container">
                        <div class="doc-no">${inputs.docNo.value}</div>
                        <hr class="red-line">
                    </div>
                </div>
            `;
        } else {
            // 续页顶端留空或按需添加标识
            html += `<div style="height: 10mm;"></div>`;
        }

        html += `<div class="body-section"></div>`;
        html += `<div class="page-number">${index}</div>`;
        
        page.innerHTML = html;
        return page;
    }

    function isOverflow(element) {
        // 允许微小的误差 (1px)
        return element.scrollHeight > element.clientHeight + 1;
    }

    function generateSealSVG(name, options = {}) {
        const radius = 75;
        const centerX = 100;
        const centerY = 100;
        
        // 1. 动态字号计算
        let fontSize = options.fontSize || 20;
        if (!options.fontSize) { // 如果没有手动指定，则使用自动计算逻辑
            if (name.length > 10) fontSize = 18;
            if (name.length > 14) fontSize = 16;
            if (name.length > 18) fontSize = 14;
            if (name.length > 24) fontSize = 12;
        }

        // 2. 缩小路径半径
        const pathRadius = 58; 
        const startX = centerX - pathRadius;
        const endX = centerX + pathRadius;

        // 3. 五角星缩放
        const starScale = options.starScale || 1.0;
        // 基础五角星坐标（中心点 100,100）
        const basePoints = [
            [100,72], [106,92], [128,92], [110,104], [118,124], 
            [100,112], [82,124], [90,104], [72,92], [94,92]
        ];
        // 应用缩放
        const starPoints = basePoints.map(p => {
            const x = 100 + (p[0] - 100) * starScale;
            const y = 100 + (p[1] - 100) * starScale;
            return `${x},${y}`;
        }).join(' ');
        
        return `
            <svg viewBox="0 0 200 200" class="seal-svg" xmlns="http://www.w3.org/2000/svg">
                <!-- 外圈 -->
                <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="red" stroke-width="3.5" />
                <!-- 五角星 -->
                <polygon points="${starPoints}" fill="red" />
                <!-- 机构名称路径 -->
                <defs>
                    <path id="sealPath" d="M ${startX},${centerY} A ${pathRadius},${pathRadius} 0 1,1 ${endX},${centerY}" />
                </defs>
                <text fill="red" font-family="SimSun" font-weight="bold" font-size="${fontSize}">
                    <textPath href="#sealPath" startOffset="50%" text-anchor="middle">
                        ${name}
                    </textPath>
                </text>
            </svg>
        `;
    }

    // PDF 导出功能
    btnExportPdf.addEventListener('click', () => {
        const element = document.getElementById('paper-container');
        const opt = {
            margin: 0,
            filename: `${inputs.title.value || '红头文件'}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // 导出前可以简单提示
        btnExportPdf.textContent = '正在生成...';
        btnExportPdf.disabled = true;

        html2pdf().set(opt).from(element).save().then(() => {
            btnExportPdf.textContent = '直接导出 PDF 文件';
            btnExportPdf.disabled = false;
        });
    });

    // 初始渲染
    render();
});
