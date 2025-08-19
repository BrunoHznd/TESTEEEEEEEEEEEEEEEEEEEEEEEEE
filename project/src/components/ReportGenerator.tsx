import React, { useState } from 'react';

// Dados de exemplo - substitua pela sua fonte de dados real
const DUMMY_ITEMS = [
  { id: 'item-1', name: 'Teste de Login', image: 'path/to/image1.jpg' },
  { id: 'item-2', name: 'Teste de Cadastro', image: 'path/to/image2.jpg' },
  { id: 'item-3', name: 'Teste de Dashboard', image: 'path/to/image3.jpg' },
  { id: 'item-4', name: 'Teste de API', image: 'path/to/image4.jpg' },
];

const ReportGenerator = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const handleToggleItem = (itemId: string) => {
    setSelectedItems(prev =>
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const handleGenerateReport = () => {
    console.log('Gerando relatório para os seguintes itens:', selectedItems);
    // Aqui você adicionaria a lógica para gerar o relatório com as imagens
    // Por exemplo, abrir uma nova janela, gerar um PDF, etc.
    alert(`Relatório gerado para: ${selectedItems.join(', ')}`);
    setIsModalOpen(false);
    setSelectedItems([]);
  };

  // Estilos inline para evitar a necessidade de arquivos CSS ou dependências de UI
  const styles = {
    modalOverlay: {
      position: 'fixed' as 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      background: 'white',
      padding: '20px',
      borderRadius: '8px',
      width: '400px',
      maxHeight: '80vh',
      overflowY: 'auto' as 'auto',
    },
    list: {
      listStyle: 'none',
      padding: 0,
    },
    listItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid #eee',
    },
    checkbox: {
      marginRight: '10px',
    },
    button: {
        padding: '10px 15px',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        backgroundColor: '#007bff',
        color: 'white',
        fontSize: '16px',
        margin: '10px 5px 0 0'
    }
  };

  return (
    <div>
      <button style={styles.button} onClick={() => setIsModalOpen(true)}>
        Gerar Relatório
      </button>

      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2>Selecione os Itens para o Relatório</h2>
            <ul style={styles.list}>
              {DUMMY_ITEMS.map(item => (
                <li key={item.id} style={styles.listItem}>
                  <input
                    type="checkbox"
                    id={item.id}
                    style={styles.checkbox}
                    checked={selectedItems.includes(item.id)}
                    onChange={() => handleToggleItem(item.id)}
                  />
                  <label htmlFor={item.id}>{item.name}</label>
                </li>
              ))}
            </ul>
            <button style={styles.button} onClick={handleGenerateReport} disabled={selectedItems.length === 0}>
              Gerar
            </button>
            <button style={{...styles.button, backgroundColor: '#6c757d'}} onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportGenerator;
