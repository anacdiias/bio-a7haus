// api/orcamento.js — Vercel Serverless Function
// Salva o formulário de orçamento diretamente no Notion

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { nome, whatsapp, email, tipo, prazo, descricao, origem } = req.body;

  if (!nome || !whatsapp || !tipo) {
    return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
  }

  const notionToken = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;

  const payload = {
    parent: { database_id: databaseId },
    properties: {
      // Título principal da entrada
      'Nome': {
        title: [{ text: { content: nome } }]
      },
      'WhatsApp': {
        phone_number: whatsapp
      },
      'E-mail': {
        email: email || null
      },
      'Tipo de projeto': {
        select: { name: tipo }
      },
      'Prazo': {
        select: { name: prazo || 'Não informado' }
      },
      'Como conheceu': {
        select: { name: origem || 'Não informado' }
      },
      'Descrição': {
        rich_text: [{ text: { content: descricao || '' } }]
      },
      'Status': {
        select: { name: 'Novo lead' }
      },
      'Data': {
        date: { start: new Date().toISOString() }
      }
    }
  };

  try {
    const notionRes = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${notionToken}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28'
      },
      body: JSON.stringify(payload)
    });

    if (!notionRes.ok) {
      const err = await notionRes.json();
      console.error('Notion error:', err);
      return res.status(500).json({ error: 'Erro ao salvar no Notion' });
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'Erro interno' });
  }
}
