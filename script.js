document.addEventListener('DOMContentLoaded', () => {
    const paperContainer = document.getElementById('paper-container');
    const toggleFooter = document.getElementById('toggle-footer');
    const toggleSeal = document.getElementById('toggle-seal');
    const toggleCustomSeal = document.getElementById('toggle-custom-seal');
    const sealConfigToggle = document.getElementById('seal-config-toggle');
    const sealCustomFields = document.getElementById('seal-custom-fields');
    
    const footerFields = document.getElementById('footer-fields');
    const btnExportPdf = document.getElementById('btn-export-pdf');

    // AI 相关元素
    const btnAiGen = document.getElementById('btn-ai-gen');
    const aiModal = document.getElementById('ai-modal');
    const btnCloseAi = document.getElementById('btn-close-ai');
    const btnDoAiGen = document.getElementById('btn-do-ai-gen');
    const btnToggleApi = document.getElementById('btn-toggle-api');
    const aiApiSettings = document.getElementById('ai-api-settings');
    const aiStatus = document.getElementById('ai-status');
    const aiPrompt = document.getElementById('ai-prompt');
    const aiBaseUrl = document.getElementById('ai-base-url');
    const aiApiKey = document.getElementById('ai-api-key');
    const aiModel = document.getElementById('ai-model');

    const inputs = {
        header: document.getElementById('input-header'),
        headerFontSize: document.getElementById('input-header-font-size'),
        headerWrap: document.getElementById('toggle-header-wrap'),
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
        sealStarSize: document.getElementById('input-seal-star-size'),
        filename: document.getElementById('input-filename')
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
        if (input) {
            input.addEventListener('input', render);
        }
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

    // AI 事件处理
    btnAiGen.addEventListener('click', () => {
        aiModal.classList.remove('hidden');
    });

    btnCloseAi.addEventListener('click', () => {
        aiModal.classList.add('hidden');
    });

    btnToggleApi.addEventListener('click', () => {
        aiApiSettings.classList.toggle('hidden');
    });

    btnDoAiGen.addEventListener('click', async () => {
        const prompt = aiPrompt.value.trim();
        const baseUrl = aiBaseUrl.value.trim();
        const apiKey = aiApiKey.value.trim();
        const model = aiModel.value.trim();

        if (!prompt) {
            alert('请输入生成要求');
            return;
        }
        if (!apiKey) {
            alert('请输入 API Key');
            aiApiSettings.classList.remove('hidden');
            return;
        }

        btnDoAiGen.disabled = true;
        aiStatus.classList.remove('hidden');

        try {
            const response = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        {
                            role: "system",
                            content: "你是一个专业的公文写作专家。请根据用户的要求，写一份正式的党政机关公文正文内容。要求：1. 语言严谨、正式。2. 符合 GB/T 9704-2012 标准的行文风格。3. 直接返回正文内容，不要包含标题、署名、日期等（这些由生成器自动处理）。"
                        },
                        {
                            role: "user",
                            content: prompt
                        }
                    ],
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || '请求失败');
            }

            const data = await response.json();
            const content = data.choices[0].message.content.trim();
            
            inputs.content.value = content;
            render();
            aiModal.classList.add('hidden');
            aiPrompt.value = '';
        } catch (error) {
            console.error('AI Generation Error:', error);
            alert(`生成失败: ${error.message}`);
        } finally {
            btnDoAiGen.disabled = false;
            aiStatus.classList.add('hidden');
        }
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
            // 注意：这里我们不直接在内容循环中检查版记，因为版记只在最后一页
            // 但如果当前就是第一页且内容不多，版记会出现在这页。
            // 实际上，内容分页通常不需要考虑版记，除非内容已经到了最后一页。
            // 为了简化，我们让内容先分，最后由署名和版记逻辑来决定是否由于它们导致再次分页。
            if (isOverflow(currentPage)) {
                bodySection.removeChild(p);
                currentPageIndex++;
                currentPage = createPage(currentPageIndex, false);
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
        
        // 5. 渲染版记 (先准备好，用于溢出检查)
        let footer = null;
        if (toggleFooter.checked) {
            footer = document.createElement('div');
            footer.className = 'footer-section';
            footer.innerHTML = `
                <div class="copy-to">抄送：<span>${inputs.copyTo.value}</span></div>
                <div class="print-info">
                    <div>${inputs.printOffice.value}</div>
                    <div>${inputs.printDate.value}</div>
                </div>
            `;
        }

        // 检查署名是否溢出
        const checkPageOverflow = (page) => {
            if (footer) {
                page.appendChild(footer);
                const overflow = isOverflow(page);
                page.removeChild(footer);
                return overflow;
            }
            return isOverflow(page);
        };

        let lastPage = paperContainer.lastElementChild;
        let activeBody = lastPage.querySelector('.body-section');
        activeBody.appendChild(sigSection);

        if (checkPageOverflow(lastPage)) {
            activeBody.removeChild(sigSection);
            currentPageIndex++;
            lastPage = createPage(currentPageIndex, false);
            paperContainer.appendChild(lastPage);
            activeBody = lastPage.querySelector('.body-section');
            activeBody.appendChild(sigSection);
        }

        // 最后添加版记
        if (footer) {
            lastPage.appendChild(footer);
            // 如果加了版记后还是溢出（虽然 checkPageOverflow 检查过，但以防万一）
            if (isOverflow(lastPage)) {
                lastPage.removeChild(footer);
                currentPageIndex++;
                lastPage = createPage(currentPageIndex, false);
                paperContainer.appendChild(lastPage);
                lastPage.appendChild(footer);
            }
        }
    }

    function createPage(index, isFirst = true) {
        const page = document.createElement('div');
        page.className = 'page';
        page.id = `page-${index}`;

        let html = '';
        if (isFirst) {
            const headerValue = inputs.header.value || '发文机关标识';
            const headerFontSize = inputs.headerFontSize.value;
            const isHeaderWrap = inputs.headerWrap.checked;
            
            document.getElementById('val-header-font-size').textContent = `${headerFontSize}pt`;

            // 只有当份号或紧急程度有值时才显示 top-meta 区域
            const hasTopMeta = inputs.serial.value.trim() !== '' || inputs.urgency.value.trim() !== '';
            let topMetaHtml = '';
            if (hasTopMeta) {
                topMetaHtml = `
                    <div class="top-meta">
                        <div class="serial-number">${inputs.serial.value}</div>
                        <div class="urgency">${inputs.urgency.value}</div>
                    </div>
                `;
            }

            html += `
                <div class="header-section">
                    ${topMetaHtml}
                    <div class="red-head-title" style="font-size: ${headerFontSize}pt; white-space: ${isHeaderWrap ? 'normal' : 'nowrap'}">
                        ${headerValue}
                    </div>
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
        const container = document.getElementById('paper-container');
        const customFilename = inputs.filename.value.trim();
        const defaultFilename = inputs.title.value || '红头文件';
        const finalFilename = customFilename ? (customFilename.endsWith('.pdf') ? customFilename : customFilename + '.pdf') : defaultFilename + '.pdf';

        // 导出前优化：克隆容器并处理 SVG
        const element = container.cloneNode(true);
        
        // 修复：确保 SVG 在导出时有明确的宽度和高度，并处理透明度
        element.querySelectorAll('svg').forEach(svg => {
            svg.setAttribute('width', '150'); // 对应约 40mm
            svg.setAttribute('height', '150');
        });

        const opt = {
            margin: 0,
            filename: finalFilename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2, 
                useCORS: true, 
                logging: false,
                letterRendering: true,
                scrollY: 0, // 修复留白：强制滚动条位置为0
                scrollX: 0
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] } // 确保分页符生效
        };

        // 导出前可以简单提示
        btnExportPdf.textContent = '正在生成...';
        btnExportPdf.disabled = true;

        html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf) => {
            // 这里可以做额外的 PDF 处理
        }).save().then(() => {
            btnExportPdf.textContent = '直接导出 PDF 文件';
            btnExportPdf.disabled = false;
        });
    });

    // 初始渲染
    render();
});
