const datasetDialog = document.querySelector('#datasetDialog');
document.querySelectorAll('[data-open-dataset]').forEach(button => {
  button.addEventListener('click', () => datasetDialog.showModal());
});
document.querySelector('#closeDataset').addEventListener('click', () => datasetDialog.close());
datasetDialog.addEventListener('click', event => {
  if (event.target === datasetDialog) {
    const rect = datasetDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) datasetDialog.close();
  }
});
document.querySelectorAll('[data-data-tab]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('[data-data-panel]').forEach(panel => { panel.hidden = panel.dataset.dataPanel !== button.dataset.dataTab; });
  });
});
