const printButton = document.getElementById('print');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());
