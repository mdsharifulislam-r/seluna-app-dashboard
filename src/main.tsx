import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { App as AntApp, ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import enUS from 'antd/locale/en_US';
import { store } from '@/store';
import { antdTheme } from '@/theme/antdTheme';
import { AppRouter } from '@/routes/AppRouter';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <StyleProvider hashPriority="high">
        <ConfigProvider theme={antdTheme} locale={enUS} componentSize="middle">
          <AntApp message={{ maxCount: 3 }} notification={{ placement: 'topRight', maxCount: 4 }}>
            <AppRouter />
          </AntApp>
        </ConfigProvider>
      </StyleProvider>
    </Provider>
  </React.StrictMode>,
);
