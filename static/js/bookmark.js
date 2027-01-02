// #DATA FUNCTIONS
function filterCol(data, colNames, colName, filter){
    let colNum = colNames.indexOf(colName);
    let filteredData = [];
    data.forEach(function(column){
        if (column[colNum] == filter){
            filteredData.push(column);
        };
    });
    return filteredData;
};

function sumCol(data, colNames, colName){
    let colNum = colNames.indexOf(colName);
    let total = 0;
    data.forEach(function(column){
        total += Number(column[colNum]);
    });
    return total;
};

function rankCol(data, colNames, colName){
    let colNum = colNames.indexOf(colName);
    let dataMap = new Map();
    data.forEach(function(work){
        let workData = work[colNum].split(",");
        for (const e of workData){
            if (e != "" && dataMap.has(e)){
                dataMap.set(e, dataMap.get(e) + 1);
            } else {
                dataMap.set(e, 1);
            };
        };
    });
    let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
    return dataSorted;
};

// rank the sum of one column, sorted by tags in another column
// e.g. sum of words (value column) by author (sort column)
function rankVals(data, colNames, valColName, sortColName){
    let colNum = colNames.indexOf(valColName);
    let sortColNum = colNames.indexOf(sortColName);
    let dataMap = new Map();
    data.forEach(function(work){
        let workData = work[sortColNum].split(",");
        for (const e of workData){
            if (e != "" && dataMap.has(e)){
                dataMap.set(e, dataMap.get(e) + Number(work[colNum]));
            } else {
                dataMap.set(e, Number(work[colNum]));
            };
        };
    });
    let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
    return dataSorted;
};

// get data from a column with a specific work id
function getCol(data, colNames, workId, idColName="id"){
    const workMap = new Map();
    const idColNum = colNames.indexOf(idColName);
    for (const work of data){
        if (work[idColNum] == workId){
            for (let i=0; i<work.length; i++){
                workMap.set(colNames[i], work[i]);
            };
            break;
        };
    };
    return workMap;
};

function rankWorks(data, colNames, rankCol, labelCol){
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

// #TEXT FUNCTIONS
function formatList(list){
    let out = [];
    for (const item of list){
        out.push(item[0] + " (" + item[1] + ")");
    };
    return out.join("\n");
};

//format number
function formatNumber(num){
    return new Intl.NumberFormat("en-US").format(Number(num));
};

// set font size
function fontSize(ctx, size){
    let fontData = ctx.font.split(" ");
    ctx.font = String(size) + "px " + fontData[1];
};

function createSummary(summaryDict, category, numItems, label){
    return "# Top " + numItems + " " + label + ":\n" + formatList(summaryDict.get(category).slice(0,numItems));
};

// ##LINE BREAKING
const splitCharsRegex = / |\/|-|:|[^ ]\([^)]|\)/;

// find best line breaks for a given line width
function breakLines(words, wordWidths, spacers, spacerWidths, size, lineWidth){
    let count = wordWidths.length;
    let offsets = [0];
    spacerWidths.push(0);
    spacers.push("");
    for (let k=0; k<count;k++){
        offsets.push(offsets.at(-1) + ((wordWidths[k] + spacerWidths[k])*size));
    };
    let minima = [0].concat(Array(count).fill(Infinity));
    let breaks = Array(count + 1).fill(0);
    for (let lineStart=0; lineStart<count; lineStart++){
        let lineEnd = lineStart+1;
        while (lineEnd <= count){
            let currentLine = offsets[lineEnd] - offsets[lineStart] - spacerWidths[lineStart+1];
            if (currentLine > lineWidth){
                break;
            };
            let cost = minima[lineStart] + Math.pow(lineWidth-currentLine,2);
            if (cost < minima[lineEnd]){
                minima[lineEnd] = cost;
                breaks[lineEnd] = lineStart;
            }
            lineEnd += 1;
        };
    };
    let lines = [];
    let lineEnd = count;
    let maxWidth = 0;
    while (lineEnd>0){
        let lineStart = breaks[lineEnd];
        let line = "";
        let lineWidth = 0;
        for (let wordIdx = lineStart; wordIdx < lineEnd; wordIdx++){
            line += words[wordIdx] + spacers[wordIdx];
            lineWidth += wordWidths[wordIdx] + spacerWidths[wordIdx];
        };
        maxWidth = Math.max(maxWidth, lineWidth);
        line = line.trim();
        lines.push(line);
        lineEnd = lineStart;
    };
    return [lines.reverse(), maxWidth];
};

// find best font size and line breaks to fit text into a box
function fitLines(words, wordWidths, spacers, spacerWidths, width, height){
    let lines = [];
    let size;
    for (size=1;size<height;size+=1){
        let [newLines, maxWidth] = breakLines(words, wordWidths, spacers, spacerWidths, size, width);
        if (newLines.length * size>height || newLines.length < lines.length || maxWidth > width){
            break;
        }
        lines = newLines;
    };
    return lines;
};

// split text into words by potential line breaking characters
function splitIntoWords(ctx, text, splitCharsRegex){
    fontSize(ctx, 1);
    let words = [];
    let spacers = [];
    let nextSplit = text.search(splitCharsRegex);
    while (nextSplit != -1) {
        if (text.charAt(nextSplit) == " "){
            words.push(text.slice(0, nextSplit));
            spacers.push(text.slice(nextSplit,nextSplit+1));
        } else {
            words.push(text.slice(0, nextSplit+1));
            spacers.push("");
        };
        text = text.slice(nextSplit+1);
        nextSplit = text.search(splitCharsRegex);
    };
    if (text != ""){
        words.push(text);
    };
    // get length of each word and spacer
    let wordWidths = [];
    let spacerWidths = [];
    for (const word of words){
        wordWidths.push(ctx.measureText(word).width);
    };
    const spacerMap = new Map();
    spacerMap.set(" ", ctx.measureText(" ").width);
    for (const spacer of spacers){
        if (spacerMap.has(spacer)){
            spacerWidths.push(spacerMap.get(spacer));
        } else {
            let spacerWidth = ctx.measureText(spacer).width;
            spacerMap.set(spacer, spacerWidth);
            spacerWidths.push(spacerWidth);
        };
    };
    return [words, wordWidths, spacers, spacerWidths];
};

// draw text in a box
function textBox(ctx, x, y, width, height, text, showBounds=false, breakLines=true, fillStyle=ctx.fillStyle, align="center"){
    // store current canvas context
    ctx.save();
    // box to preview area text may take up
    if (showBounds) {
        ctx.strokeStyle = "gray";
        ctx.strokeRect(x - width/2, y - height/2, width, height);
    }
    let textLines;
    if (breakLines){
        let [words, wordWidths, spacers, spacerWidths] = splitIntoWords(ctx, text, splitCharsRegex);
        textLines = fitLines(words, wordWidths, spacers, spacerWidths, width, height);
    } else {
        textLines = String(text).split("\n");
    };
    // draw text
    ctx.fillStyle = fillStyle;
    fontSize(ctx, height);
    let maxWidth = 0;
    for (const line of textLines){
        const lineSize = ctx.measureText(line);
        maxWidth = Math.max(maxWidth, lineSize.width);
    };
    let size = Math.min(height / textLines.length, height * (width / maxWidth));
    fontSize(ctx, size);
    ctx.textBaseline = "middle";
    for (const [index, line] of textLines.entries()){
        const lineSize = ctx.measureText(line);
        switch (align){
            case "center":
                ctx.fillText(line, x - lineSize.width/2, y - size * (textLines.length/2 - index - 1/2));
                break;
            case "left":
                ctx.fillText(line, x - width/2, y - size * (textLines.length/2 - index - 1/2));
                break;
            case "right":
                ctx.fillText(line, x + width/2 - lineSize.width, y - size * (textLines.length/2 - index - 1/2));
        };
        
    };
    ctx.restore();
};

// #LAYOUTS
// define a series of boxes and their relationships and find how best to display them
class Layout {
    fontSize;
    layoutHeight;
    boxes = [];
    constructor(ctx, x, y, width, height, splitCharsRegex, showBounds = false, defaultFillstyle = "black") {
        this.ctx = ctx;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.splitCharsRegex = splitCharsRegex;
        this.showBounds = showBounds;
        this.defaultFillstyle = defaultFillstyle;
    };
    getBoxes(){
        return this.boxes;
    };
    // add a spacing box
    addBox(height, stretch=0, xOffset=0){
        const box = new layoutBox(this.ctx, xOffset, this.width, height, this.showBounds, stretch);
        this.boxes.push(box);
    };
    // add a variable spacing box
    addRelBox(lines, stretch=0, xOffset=0){
        const box = new layoutRelBox(this.ctx, xOffset, this.width, lines, this.showBounds, stretch);
        this.boxes.push(box);
    };
    // add a text box
    addText(text, width = this.width, xOffset=0, relativeSize = 1, fillStyle="", align="center", stretch=0, splitCharsRegex = this.splitCharsRegex){
        if (fillStyle == ""){
            fillStyle = this.defaultFillstyle;
        };
        const textBox = new layoutText(this.ctx, width, String(text), xOffset, splitCharsRegex, relativeSize, this.showBounds, fillStyle, align, stretch);
        this.boxes.push(textBox);
    };
    // get best layout
    calculateLayout(){
        // get best font size for each textbox
        for (let size=1;size<this.height;size++){
            let totalHeight = 0;
            let totalStretch = 0;
            for (const box of this.boxes){
                totalHeight += box.getHeight(size);
                totalStretch += box.stretch;
            };
            if (totalHeight>this.height){
                break;
            };
            this.layoutHeight = totalHeight;
            this.fontSize = size;
            this.totalStretch = totalStretch;
        };
        // translate heights into actual coordinates
        let slack = this.height - this.layoutHeight;
        let currentY = this.y - (this.height/2);
        let spacing;
        if (this.totalStretch > 0){
            spacing = slack/this.totalStretch;
        } else {
            spacing = slack;
            currentY += spacing/2;
        };
        for (const box of this.boxes){
            box.setCoords(this.x, currentY + box.height/2 + spacing * box.stretch/2);
            currentY += box.height + spacing * box.stretch;
        };
    };
    // draw all boxes
    draw(){
        if (this.showBounds){
            this.ctx.strokeRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        };
        for (const box of this.boxes){
            box.draw();
        };
    };
};

// fixed size blank box in layout for spacing
class layoutBox {
    x;
    y;
    constructor(ctx, xOffset, width, height, showBounds, stretch){
        this.ctx = ctx;
        this.xOffset = xOffset;
        this.width = width;
        this.height = height;
        this.showBounds = showBounds;
        this.stretch = stretch;
    };
    getHeight(size){
        return this.height;
    };
    setCoords(x, y){
        this.x = x + this.xOffset;
        this.y = y;
    };
    getCoords(){
        return [this.x, this.y];
    };
    draw(){
        if (this.showBounds){
            this.ctx.save();
            this.ctx.fillStyle = "gray";
            this.ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
            this.ctx.restore();
        };
    };
};

// relative size blank box in layout for spacing
class layoutRelBox extends layoutBox{
    height;
    testHeight;
    constructor(ctx, xOffset, width, lines, showBounds, stretch){
        super(ctx, xOffset, width, 0, showBounds, stretch);
        this.lines = lines;
    };
    getHeight(size){
        this.height = this.testHeight;
        this.testHeight = size * this.lines;
        return this.testHeight;
    };
};

// text box in layout
class layoutText {
    x;
    y;
    height;
    testHeight;
    lines;
    testLines;
    constructor(ctx, width, text, xOffset, splitCharsRegex, relativeSize, showBounds, fillStyle, align, stretch){
        this.ctx = ctx;
        this.width = width;
        [this.words, this.wordWidths, this.spacers, this.spacerWidths] = splitIntoWords(ctx, text, splitCharsRegex);
        this.xOffset = xOffset;
        this.relativeSize = relativeSize;
        this.showBounds = showBounds;
        this.fillStyle = fillStyle;
        this.align = align;
        this.stretch = stretch;
    };
    getHeight(baseFontSize){
        this.lines = this.testLines;
        this.height = this.testHeight;
        let maxWidth;
        [this.testLines, maxWidth] = breakLines(this.words, this.wordWidths, this.spacers, this.spacerWidths, baseFontSize * this.relativeSize, this.width);
        this.testHeight = this.testLines.length * baseFontSize * this.relativeSize;
        if (maxWidth * baseFontSize * this.relativeSize > this.width){
            return Infinity;
        };
        
        return this.testHeight;
    };
    setCoords(x, y){
        this.x = x + this.xOffset;
        this.y = y;
    };
    getCoords(){
        return [this.x, this.y];
    };
    draw(){
        textBox(this.ctx, this.x, this.y, this.width, this.height, this.lines.join("\n"), this.showBounds, false, this.fillStyle, this.align);
    };
};

// #COMMENTS
function catComment(map, value, defaultComment){
    if (map.has(value)){
        return map.get(value);
    } else {
        return defaultComment;
    };
};

const categorySymbols = new Map([
   ["F/F", "\u{2640}"],
   ["M/M", "\u{2642}"],
   ["F/M", "\u{229E}"],
   ["Multi", "\u{2645}"],
   ["Other", "\u{26A5}"],
   ["Gen", "\u{2299}"],
   ["No category", ""]
]);

const categoryImages = new Map([
   ["F/F", "venus"],
   ["M/M", "mars"],
   ["F/M", "mercury"],
   ["Multi", "earth"],
   ["Other", "uranus"],
   ["Gen", "sun"],
   ["No category", "saturn"]
]);

function numComment(list, num){
    for (const comment of list){
        if (num < comment[0]){
            return comment[1];
        };
    };
};

// #IMAGE FUNCTIONS
function centeredImage(ctx, img, x, y, width, height){
    ctx.drawImage(img, x-width/2, y-height/2, width, height);
};

// create empty page
function createPage(pageId, width=1080, height=1920, backgroundFill="white"){
    const p = document.getElementById(pageId);
    p.style.display = "inline";
    p.width = width;
    p.height = height;
    const page = p.getContext("2d");
    
    //background
    page.fillStyle = backgroundFill;
    page.fillRect(0, 0, width, height);

    //font
    page.fillStyle = "black";
    page.font = "10px edwin";
    return page;
};

// get image
const loadImage = async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
};

// images to load
const imagePreloads = new Map([
    ["logo", "/images/logo.png"],
    ["sun", "/images/sun.png"],
    ["mercury", "/images/mercury.png"],
    ["venus", "/images/venus.png"],
    ["earth", "/images/earth.png"],
    ["mars", "/images/mars.png"],
    ["jupiter", "/images/jupiter.png"],
    ["saturn", "/images/saturn.png"],
    ["uranus", "/images/uranus.png"],
    ["neptune", "/images/neptune.png"],
    ["star", "/images/star.png"],
    ["night_sky", "/images/Night_Sky_at_the_Pillar_(51484183185).jpg"]
]);

// #PLOTTING
function linePlot(ctx, x, y, width, height, xVals, yVals, xLabels, imageData, showBounds=false, padding=30){
    const xStart = x-(width/2);
    const yStart = y+(height/2);

    ctx.save();
    if (showBounds) {
        ctx.fillStyle = "gray";
        ctx.fillRect(xStart, yStart - height, width, height);
    };

    ctx.fillStyle = "white";
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    const xMin = Math.min(...xVals);
    const yMin = Math.min(...yVals);
    const xScale = (width - (2 * padding))/(Math.max(...xVals) - xMin);
    const yScale = (height - (3 * padding))/(Math.max(...yVals) - yMin);
    ctx.beginPath();
    ctx.moveTo(xStart + ((xVals[0] - xMin) * xScale) + padding, yStart - ((yVals[0] - yMin) * yScale) - (padding*2))
    centeredImage(ctx, imageData, xStart + ((xVals[0] - xMin) * xScale) + padding, yStart - ((yVals[0] - yMin) * yScale) - (padding*2), imageData.width, imageData.height);
    fontSize(ctx, 30);
    textBox(ctx, xStart + ((xVals[0] - xMin) * xScale) + padding, yStart - padding + 10, 100, 40, xLabels[0], false, false);
    for (let i=1; i<xVals.length; i++){
        ctx.lineTo(xStart + ((xVals[i] - xMin) * xScale) + padding, yStart - ((yVals[i] - yMin) * yScale) - (padding*2));
        centeredImage(ctx, imageData, xStart + ((xVals[i] - xMin) * xScale) + padding, yStart - ((yVals[i] - yMin) * yScale) - (padding*2), imageData.width, imageData.height);
        textBox(ctx, xStart + ((xVals[i] - xMin) * xScale) + padding, yStart - padding + 10, 80, 40, xLabels[i], false, false);
    };
    ctx.stroke();
    ctx.restore();
};

const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    const year = document.getElementById("target-year").value;
    const data_text = document.getElementById("work-data").value.split("\n");
    let data = [];
    const colNames = data_text.shift().split("\t");
    data_text.forEach(work_data => {
        if (work_data != ""){
            data.push(work_data.split("\t"));
        };
    });

    // read aliases
    const aliases_text = document.getElementById("aliases").value.split("\n");
    const aliases = new Map();
    aliases_text.forEach(alias_line => {
        const alias_data = alias_line.split("\t");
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
            let workData = work[colNum].split(",");
            let workDataAliased = new Set();
            for (let entry of workData) {
                if (aliasesForCol.has(entry)){
                    workDataAliased.add(aliasesForCol.get(entry));
                } else {
                    workDataAliased.add(entry);
                };
            };
            work[colNum] = Array.from(workDataAliased.keys()).join(",");
            return work;
        });
    };

    // filter data
    if (year != ""){
        data = filterCol(data, colNames, "visit_year", year);
    };
    data = filterCol(data, colNames, "marked_for_later", "");

    // generate summary stats
    const summary = new Map();
    summary.set("words", sumCol(data, colNames, "words"));
    summary.set("works", data.length);
    summary.set("relationships", rankCol(data, colNames, "relationships"));
    summary.set("characters", rankCol(data, colNames, "characters"));
    summary.set("tags", rankCol(data, colNames, "freeform"));
    summary.set("fandoms", rankCol(data, colNames, "fandom"));
    summary.set("authors", rankCol(data, colNames, "author"));
    summary.set("ratings", rankCol(data, colNames, "rating"));
    summary.set("categories", rankCol(data, colNames, "categories"));
    summary.set("works_month", rankCol(data, colNames, "visit_month"));
    summary.set("words_id", rankWorks(data, colNames, "words", "id"));
    summary.set("words_author", rankVals(data, colNames, "words", "author"));

    const extraStats = document.getElementById("extra-stats");
    if (extraStats.checked){
        const statsText = [];
        statsText.push("# Words: " + summary.get("words"));
        statsText.push("# Works: " + summary.get("works"));
        statsText.push(createSummary(summary, "fandoms", 15, "Fandoms by number of works"));
        statsText.push(createSummary(summary, "characters", 20, "Characters by number of works"));
        statsText.push(createSummary(summary, "relationships", 40, "Relationships by number of works"));
        statsText.push(createSummary(summary, "tags", 100, "Tags by number of works"));
        statsText.push(createSummary(summary, "categories", 7, "Categories by number of works"));
        statsText.push(createSummary(summary, "ratings", 5, "Ratings by number of works"));
        statsText.push(createSummary(summary, "authors", 10, "Authors by number of works"));
        statsText.push(createSummary(summary, "words_author", 10, "Authors by number of words"));
        const wordsById = summary.get("words_id");
        let wordsByWork = [];
        for (const id of wordsById){
            const workData = getCol(data, colNames, id[0]);
            console.log(workData);
            wordsByWork.push([workData.get("title") + " by " + workData.get("author").split(",").join(", "), workData.get("words")])
        };
        summary.set("words_work", wordsByWork);
        statsText.push(createSummary(summary, "words_work", 10, "Works by number of words"));
        document.getElementById("output-text").innerText = statsText.join("\n\n");
    } else {
        document.getElementById("output-text").innerText = "";
    };

    // ensure font and images are loaded
    document.fonts.load("12px junicode").then(font => {
        Promise.all(Array.from(imagePreloads.values()).map(loadImage)).then(images => {
            // get image data as map
            const imageData = new Map();
            for (let imageIdx=0; imageIdx<images.length; imageIdx++){
                imageData.set(Array.from(imagePreloads.keys())[imageIdx], images[imageIdx]);
            };

            //bookmark settings
            const pageWidth = 720;
            const pageHeight = 1920;
            const bookmarkWidth = 620;
            const bookmarkHeight = 1820;
            const fillet = 70;
            const midY = pageHeight/2;
            const midX = pageWidth/2;
            const cornerY = (pageHeight-bookmarkHeight)/2;
            const cornerX = (pageWidth-bookmarkWidth)/2;
            const holePunchRadius = 20;
            const borderWidth = 20;

            // create images
            const showBounds = false;

            //bookmark front
            const bookmark1 = createPage("bookmark-1", pageWidth, pageHeight);
            //bookmark1.drawImage(imageData.get("bookmark"), 0, 0);
            bookmark1.translate(pageWidth, 0);
            bookmark1.rotate(Math.PI/2);
            bookmark1.drawImage(imageData.get("night_sky"), 0, 400, pageHeight/1.5, pageWidth/1.5, 0, 0, pageHeight, pageWidth);

            const wordsLayout = new Layout(bookmark1, cornerY + 760, midX, 1280, bookmarkWidth - (2*fillet), splitCharsRegex, showBounds);
            wordsLayout.addText(formatNumber(summary.get("words")), wordsLayout.width, 0, 4, "white", "left");
            wordsLayout.addText("words", wordsLayout.width, 20, 1, "white", "left");
            wordsLayout.addRelBox(4);
            wordsLayout.calculateLayout();
            wordsLayout.draw();

            // plot works read per month
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const worksMonthData = summary.get("works_month");
            const worksByMonth = Array(12).fill(0);
            for (const entry of worksMonthData){
                const idx = months.indexOf(entry[0]);
                if (idx != -1){
                    worksByMonth[idx] = entry[1];
                };
            };
            const plotBox = wordsLayout.getBoxes()[2];
            const [plotX, plotY] = plotBox.getCoords();
            linePlot(bookmark1, plotX, plotY, plotBox.width, plotBox.height, [1,2,3,4,5,6,7,8,9,10,11,12], worksByMonth, months, imageData.get("star"), showBounds);

            //centeredImage(bookmark1, imageData.get("logo"), cornerY + 300, cornerX + 200, imageData.get("logo").width, imageData.get("logo").height);

            const worksLayout = new Layout(bookmark1, cornerY + bookmarkHeight - 230, midX, 300, bookmarkWidth - (2*fillet), splitCharsRegex, showBounds, "white");
            worksLayout.addBox(220);
            worksLayout.addBox(10, 1);
            worksLayout.addText(formatNumber(summary.get("works")), worksLayout.width, 0, 4);
            worksLayout.addText("works");
            worksLayout.calculateLayout();
            worksLayout.draw();

            const [logoX, logoY] = worksLayout.getBoxes()[0].getCoords();
            centeredImage(bookmark1, imageData.get("logo"), logoX, logoY, imageData.get("logo").width * .8, imageData.get("logo").height * .8);

            //outline
            bookmark1.fillStyle = "white";
            bookmark1.strokeStyle = "white";
            bookmark1.lineWidth = borderWidth;
            bookmark1.beginPath();
            bookmark1.roundRect(cornerY, cornerX, bookmarkHeight, bookmarkWidth, fillet);
            bookmark1.stroke();

            const holePunch = document.getElementById("hole-punch");
            if (holePunch.checked){
                bookmark1.beginPath();
                bookmark1.ellipse(cornerY + fillet, midX, holePunchRadius, holePunchRadius, 0, 0, Math.PI*2);
                bookmark1.fill();
            };

            //bookmark back
            const bookmark2 = createPage("bookmark-2", 720, 1920);
            bookmark2.translate(pageWidth, 0);
            bookmark2.rotate(Math.PI/2);
            bookmark2.drawImage(imageData.get("night_sky"), 300, 0, pageHeight/1.5, pageWidth/1.5, 0, 0, pageHeight, pageWidth);
            bookmark2.rotate(-Math.PI/2);
            bookmark2.translate( -pageWidth, 0);
            //bookmark2.drawImage(imageData.get("bookmark"), 0, 0);

            const sectionVSpace = 1;
            const listVSpace = .4;

            const p2Layout = new Layout(bookmark2, midX, midY, bookmarkWidth-(2*fillet), bookmarkHeight-(2*fillet), splitCharsRegex, showBounds, "white");
            if (holePunch.checked){
                p2Layout.addBox(holePunchRadius + 10);
            } else {
                p2Layout.addBox(0);
            };
            p2Layout.addBox(300);
            p2Layout.addText("ships", p2Layout.width, 0, 2);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("relationships")[0][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("relationships")[1][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("relationships")[2][0]);
            p2Layout.addRelBox(sectionVSpace, 1);
            p2Layout.addText("fandoms", p2Layout.width, 0, 2);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("fandoms")[0][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("fandoms")[1][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("fandoms")[2][0]);
            p2Layout.addRelBox(sectionVSpace, 1);
            p2Layout.addText("tags", p2Layout.width, 0, 2);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("tags")[0][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("tags")[1][0]);
            p2Layout.addRelBox(listVSpace);
            p2Layout.addText(summary.get("tags")[2][0]);
            p2Layout.addBox(30);
            p2Layout.calculateLayout();
            p2Layout.draw();

            const [catImageX, catImageY] = p2Layout.getBoxes()[1].getCoords();
            const categoryImage = imageData.get(catComment(categoryImages, summary.get("categories")[0][0], "neptune"));
            centeredImage(bookmark2, categoryImage, catImageX, catImageY, categoryImage.width, categoryImage.height);

            //outline
            bookmark2.fillStyle = "white";
            bookmark2.strokeStyle = "white";
            bookmark2.lineWidth = borderWidth;
            bookmark2.beginPath();
            bookmark2.roundRect(cornerX, cornerY, bookmarkWidth, bookmarkHeight, fillet);
            bookmark2.stroke();

            if (holePunch.checked){
                bookmark2.beginPath();
                bookmark2.ellipse(midX, cornerY + fillet, holePunchRadius, holePunchRadius, 0, 0, Math.PI*2);
                bookmark2.fill();
            };
        });
    });
});
