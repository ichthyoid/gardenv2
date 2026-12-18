const button = document.getElementById('confirm');
button.addEventListener('click', function(){
    const year = document.getElementById('target-year').value;
    const data_text = document.getElementById('work-data').value.split('\n');
    let data = [];
    const colNames = data_text.shift().split('\t');
    data_text.forEach(work_data => {
        if (work_data != ''){
            data.push(work_data.split('\t'));
        }
    });

    // read aliases
    const aliases_text = document.getElementById('aliases').value.split('\n');
    const aliases = new Map();
    aliases_text.forEach(alias_line => {
        const alias_data = alias_line.split('\t');
        // what column should the alias apply to
        const alias_col = alias_data.shift();
        // what should we replace aliases with
        const alias_replacement = alias_data.shift();
        for (const alias of alias_data){
            if (!aliases.has(alias_col)){
                let map = new Map();
                aliases.set(alias_col, map);
            };
            aliases.get(alias_col).set(alias, alias_replacement);
        };
    });
    
    // replace alias names in data
    for (const colName of aliases.keys()){
        const colNum = colNames.indexOf(colName);
        const aliasesForCol = aliases.get(colName);
        data = data.map(work => {
            let workData = work[colNum].split(',');
            let workDataAliased = new Set();
            for (let entry of workData) {
                if (aliasesForCol.has(entry)){
                    workDataAliased.add(aliasesForCol.get(entry));
                } else {
                    workDataAliased.add(entry);
                };
            };
            work[colNum] = workDataAliased.keys().join(',');
            return work;
        });
    };

    // data functions
    function filterCol(data, colName, filter){
        let colNum = colNames.indexOf(colName);
        let filteredData = [];
        data.forEach(function(column){
            if (column[colNum] == filter){
                filteredData.push(column);
            };
        });
        return filteredData;
    };

    function sumCol(data, colName){
        let colNum = colNames.indexOf(colName);
        let total = 0;
        data.forEach(function(column){
            total += Number(column[colNum]);
        });
        return total;
    };

    function rankCol(data, colName){
        let colNum = colNames.indexOf(colName);
        let dataMap = new Map();
        data.forEach(function(work){
            let workData = work[colNum].split(',');
            for (const e of workData){
                if (e != '' && dataMap.has(e)){
                    dataMap.set(e, dataMap.get(e) + 1);
                } else {
                    dataMap.set(e, 1);
                };
            };
        });
        let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
        return dataSorted;
    };

    function rankWorks(data, rankCol, labelCol){
        const rankColNum = colNames.indexOf(rankCol);
        const labelColNum = colNames.indexOf(labelCol);
        const dataList = [];
        data.forEach(function(work){
            let workData = Number(work[rankColNum]);
            let workLabel = work[labelColNum];
            dataList.push([workLabel, workData]);
        });
        const dataSorted = dataList.sort((a,b) => b[1] - a[1]);
        return dataSorted;
    };

    function formatList(list){
        let out = [];
        for (const item of list){
            out.push(item[0] + ' (' + item[1] + ')');
        };
        return out.join(', ');
    };

    // draw functions
    function fontSize(ctx, size){
        let fontData = ctx.font.split(' ');
        ctx.font = String(size) + 'px ' + fontData[1];
    };

    function centeredImage(ctx, img, x, y, width, height){
        ctx.drawImage(img, x-width/2, y-height/2, width, height)
    };

    function textBox(ctx, x, y, width, height, text, fill=false){
        // store current fill color
        let prevFill = ctx.fillStyle;
        // box to preview area text may take up
        if (fill) {
            ctx.fillStyle = 'gray';
            ctx.fillRect(x - width/2, y - height/2, width, height);
        }
        ctx.fillStyle = prevFill;
        // draw text
        fontSize(ctx, height);
        let textSize = ctx.measureText(text);
        fontSize(ctx, Math.min(height, height * (width / textSize.width)));
        textSize = ctx.measureText(text);
        ctx.fillText(text, x - textSize.width/2, y + textSize.actualBoundingBoxAscent/2);
    };

    // filter data
    if (year != ''){
        data = filterCol(data, 'visit_year', year);
    };
    data = filterCol(data, 'marked_for_later', '');

    // generate summary stats
    const summary = new Map();
    summary.set('words', sumCol(data, 'words'));
    summary.set('works', data.length);
    summary.set('relationships', rankCol(data, 'relationships'));
    summary.set('characters', rankCol(data, 'characters'));
    summary.set('tags', rankCol(data, 'freeform'));
    summary.set('fandoms', rankCol(data, 'fandom'));
    summary.set('authors', rankCol(data, 'author'));
    summary.set('words_title', rankWorks(data, 'words', 'title'));
    summary.set('words_author', rankWorks(data, 'words', 'author'));
    document.getElementById('output-text').innerText = formatList(summary.get('fandoms'));
    
    // image functions
    function createPage(pageId){
        const p = document.getElementById(pageId);
        p.style.display = 'inline';
        const page = p.getContext('2d');
        
        //background
        page.fillStyle = 'black';
        page.fillRect(0, 0, 1080, 1920);

        page.fillStyle = 'white';
        page.font = '10px league_spartan_bold';
        return page;
    };

    const imagePreloads = [
        'https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/1.png',
        'https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/2.png',
        'https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/3.png',
        'https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/4.png',
    ];

    const loadImage = async src => {
        const img = new Image();
        img.src = src;
        await img.decode();
        return img;
    };


    document.fonts.load("12px league_spartan_bold").then(font => {
        Promise.all(imagePreloads.map(loadImage)).then(images => {
            const showBounds = false;

            //page 1
            const page1 = createPage('page-1');
            page1.fillStyle = 'black';
            page1.drawImage(images[0], 0, 0, 1080, 1920);

            textBox(page1, 540, 300, 180, 80, year, showBounds);
            textBox(page1, 540, 560, 800, 200, summary.get('works'), showBounds);
            textBox(page1, 540, 950, 800, 150, summary.get('words'), showBounds);
            textBox(page1, 540, 1080, 300, 100, 'words', showBounds);
            textBox(page1, 540, 1240, 600, 200, "that's a number of words.", showBounds);
            
            textBox(page1, 540, 1500, 600, 120, summary.get('words_title')[0][0], showBounds);
            textBox(page1, 540, 1610, 500, 80, "by " + summary.get('words_author')[0][0], showBounds);
            textBox(page1, 540, 1680, 400, 50, "with " + summary.get('words_title')[0][1] + " words", showBounds);
            textBox(page1, 540, 1760, 500, 100, "that's also a number of words", showBounds);

            //page 2
            const page2 = createPage('page-2');
            page2.fillStyle = 'white';
            page2.drawImage(images[1], 0, 0, 1080, 1920);

            textBox(page2, 540, 730, 750, 150, summary.get('fandoms')[0][0], showBounds);
            page2.fillStyle = 'black';
            textBox(page2, 540, 980, 700, 100, summary.get('fandoms')[1][0], showBounds);

            textBox(page2, 540, 1060, 100, 50, 'and', showBounds);

            textBox(page2, 540, 1130, 500, 80, summary.get('fandoms')[2][0], showBounds);

            textBox(page2, 540, 1400, 700, 120, summary.get('characters')[0][0], showBounds);
            textBox(page2, 540, 1520, 500, 80, "who appears in " + summary.get('characters')[0][1] + " works", showBounds);

            //page 3
            const page3 = createPage('page-3');
            page3.drawImage(images[2], 0, 0, 1080, 1920);

            //page 4
            const page4 = createPage('page-4');
            page4.drawImage(images[3], 0, 0, 1080, 1920);
        });
    });
});