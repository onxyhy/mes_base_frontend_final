import React, { useState, useEffect, useCallback } from 'react';
import { 
  Package, Plus, Edit, Trash2, History, Search, 
  ChevronLeft, ChevronRight, X, Save, CheckCircle, 
  XCircle, Info, ArrowRight 
} from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://localhost:8080/api';

// Enum 정의
const ProductType = {
  FINISHED: { value: 'FINISHED', label: '완제품' },
  SEMI: { value: 'SEMI', label: '반제품' },
  RAW: { value: 'RAW', label: '원자재' }
};

const ProductCategory = {
  ELECTRONICS: { value: 'ELECTRONICS', label: '전자제품' },
  MECHANICAL_PARTS: { value: 'MECHANICAL_PARTS', label: '기계부품' },
  CHEMICALS: { value: 'CHEMICALS', label: '화학제품' },
  TEXTILES: { value: 'TEXTILES', label: '섬유' }
};

const UnitOfMeasure = {
  EA: { value: 'EA', label: '개' },
  KG: { value: 'KG', label: '킬로그램' },
  M: { value: 'M', label: '미터' },
  L: { value: 'L', label: '리터' },
  SET: { value: 'SET', label: '세트' }
};

// 토스트 컴포넌트
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
  const Icon = type === 'success' ? CheckCircle : type === 'error' ? XCircle : Info;

  return (
    <div className={`toast ${bgColor}`}>
      <Icon size={20} />
      <span>{message}</span>
    </div>
  );
};

// 제품 목록 컴포넌트
const ProductList = ({ onEdit, onViewHistory, showToast }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchType, setSearchType] = useState('name');
  const [searchValue, setSearchValue] = useState('');
  const [categoryValue, setCategoryValue] = useState('ELECTRONICS');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: '10'
      });
      
      // 검색 타입에 따라 파라미터 설정
      if (searchType === 'name' && searchValue) {
        params.append('stype', 'name');
        params.append('svalue', searchValue);
      } else if (searchType === 'category') {
        params.append('stype', 'category');
        params.append('svalue', categoryValue);
      }
      
      const response = await fetch(`${API_BASE_URL}/products?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      const result = text ? JSON.parse(text) : { success: false, data: { content: [], totalPages: 0 } };
      
      if (result.success) {
        setProducts(result.data.content || []);
        setTotalPages(result.data.totalPages || 0);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      showToast('제품 목록 조회 실패: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, searchType, searchValue, categoryValue, showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm('정말로 이 제품을 삭제하시겠습니까?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE'
      });
      const result = await response.json();
      
      if (result.success) {
        showToast('제품이 삭제되었습니다', 'success');
        fetchProducts();
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      showToast('삭제 실패: ' + error.message, 'error');
    }
  };

  return (
    <div className="product-list">
      <div className="search-bar">
        <select 
          value={searchType}
          onChange={(e) => {
            setSearchType(e.target.value);
            // 검색 타입 변경 시 검색값 초기화
            if (e.target.value === 'category') {
              setSearchValue('');
            } else {
              setCategoryValue('ELECTRONICS');
            }
          }}
          className="search-select"
        >
          <option value="name">제품명</option>
          <option value="category">카테고리</option>
        </select>
        
        {searchType === 'name' ? (
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="제품명을 입력하세요"
            className="search-input"
          />
        ) : (
          <select
            value={categoryValue}
            onChange={(e) => setCategoryValue(e.target.value)}
            className="search-input"
          >
            {Object.values(ProductCategory).map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        )}
        
        <button
          onClick={() => { setPage(0); fetchProducts(); }}
          className="btn btn-primary"
        >
          <Search size={18} />
          검색
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="table-container">
          <table className="product-table">
            <thead>
              <tr>
                <th>제품코드</th>
                <th>제품명</th>
                <th>타입</th>
                <th>카테고리</th>
                <th>단위</th>
                <th>안전재고</th>
                <th>상태</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.productId}>
                  <td>{product.cd_material}</td>
                  <td>{product.nm_material}</td>
                  <td>
                    <span className="badge badge-blue">
                      {ProductType[product.type]?.label || product.type}
                    </span>
                  </td>
                  <td>{ProductCategory[product.category]?.label || product.category}</td>
                  <td>{UnitOfMeasure[product.unit]?.label || product.unit}</td>
                  <td>{product.safetyStock}</td>
                  <td>
                    <span className={`badge ${product.isActive ? 'badge-green' : 'badge-red'}`}>
                      {product.isActive ? '활성' : '비활성'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEdit(product.productId)}
                        className="btn-icon btn-edit"
                        title="수정"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => onViewHistory(product.productId)}
                        className="btn-icon btn-history"
                        title="이력"
                      >
                        <History size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.productId)}
                        className="btn-icon btn-delete"
                        title="삭제"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="btn btn-pagination"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="page-info">
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="btn btn-pagination"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

// 제품 폼 컴포넌트
const ProductForm = ({ productId, onSave, onCancel, showToast }) => {
  const [formData, setFormData] = useState({
    nm_material: '',
    type: 'FINISHED',
    category: 'ELECTRONICS',
    unit: 'EA',
    safetyStock: 0,  // 기본값 0 유지
    isActive: true,
    description: '',
    specifications: '',
    notes: ''
  });
  const [originalData, setOriginalData] = useState(null); // 원본 데이터 저장
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};
      
      const initialData = {
        nm_material: data.nm_material || '',
        type: data.type || 'FINISHED',
        category: data.category || 'ELECTRONICS',
        unit: data.unit || 'EA',
        safetyStock: data.safetyStock || 0,
        isActive: data.isActive !== false,
        description: data.additionalInfo?.description || '',
        specifications: data.additionalInfo?.specifications || '',
        notes: data.additionalInfo?.notes || ''
      };
      
      setFormData(initialData);
      setOriginalData(initialData); // 원본 데이터 저장
    } catch (error) {
      showToast('제품 정보 조회 실패', 'error');
    }
  };

  // 필드명을 한글로 변환하는 매핑
  const fieldNameMap = {
    nm_material: '제품명',
    type: '제품 타입',
    category: '카테고리',
    unit: '단위',
    safetyStock: '안전재고',
    isActive: '상태',
    description: '설명',
    specifications: '사양',
    notes: '비고'
  };

  // 변경된 필드만 추출하는 함수
  const getChangedFields = () => {
    if (!originalData) return formData;
    
    const changes = {};
    
    // 각 필드를 비교하여 변경된 것만 추출
    Object.keys(formData).forEach(key => {
      if (formData[key] !== originalData[key]) {
        // 빈 문자열이 된 경우도 포함
        if (formData[key] !== '' || originalData[key] !== '') {
          changes[key] = formData[key];
        }
      }
    });
    
    return changes;
  };

  // 변경된 필드의 한글명과 값을 함께 반환
  const getChangedFieldsWithValues = () => {
    if (!originalData) return [];
    const changes = getChangedFields();
    const result = [];
    
    Object.keys(changes).forEach(key => {
      const fieldName = fieldNameMap[key] || key;
      let value = changes[key];
      
      // 값을 읽기 쉽게 변환
      if (key === 'type') {
        value = ProductType[value]?.label || value;
      } else if (key === 'category') {
        value = ProductCategory[value]?.label || value;
      } else if (key === 'unit') {
        value = UnitOfMeasure[value]?.label || value;
      } else if (key === 'isActive') {
        value = value ? '활성' : '비활성';
      }
      
      result.push(`${fieldName}: ${value}`);
    });
    
    return result;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = productId 
        ? `${API_BASE_URL}/products/${productId}`
        : `${API_BASE_URL}/products`;
      
      const method = productId ? 'PUT' : 'POST';
      
      let payload;
      let changedFieldsDisplay = [];
      
      if (productId) {
        // 수정 시: 변경된 필드만 전송
        const changedFields = getChangedFields();
        
        if (Object.keys(changedFields).length === 0) {
          showToast('변경된 내용이 없습니다', 'info');
          setLoading(false);
          return;
        }
        
        payload = changedFields;
        changedFieldsDisplay = getChangedFieldsWithValues();
        console.log('변경된 항목:', changedFieldsDisplay.join(', '));
      } else {
        // 등록 시: 모든 필드 전송
        // 안전재고가 null이거나 빈 값이면 0으로 설정
        const safetyStockValue = formData.safetyStock === null || formData.safetyStock === '' 
          ? 0 
          : formData.safetyStock;
        
        payload = {
          ...formData,
          safetyStock: safetyStockValue,
          id_create: 'admin'
        };
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      // 응답 처리 개선
      let result;
      try {
        const text = await response.text();
        result = text ? JSON.parse(text) : { success: response.ok };
      } catch (parseError) {
        console.error('Response parsing error:', parseError);
        result = { success: response.ok };
      }
      
      if (result.success || response.ok) {
        const message = productId 
          ? `제품이 수정되었습니다 (${changedFieldsDisplay.join(', ')})`
          : '제품이 등록되었습니다';
        showToast(message, 'success');
        onSave();
      } else {
        throw new Error(result.message || '처리 실패');
      }
    } catch (error) {
      showToast('저장 실패: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 필드가 변경되었는지 확인
  const isFieldChanged = (fieldName) => {
    if (!originalData || !productId) return false;
    return formData[fieldName] !== originalData[fieldName];
  };

  return (
    <form onSubmit={handleSubmit} className="product-form">
      {productId && originalData && (
        <div className="change-indicator">
          <span>변경된 항목: </span>
          {getChangedFieldsWithValues().length > 0 ? (
            <span className="changed-count">
              {getChangedFieldsWithValues().join(', ')}
            </span>
          ) : (
            <span className="no-change">없음</span>
          )}
        </div>
      )}
      
      <div className="form-grid">
        <div className="form-group">
          <label className={isFieldChanged('nm_material') ? 'changed' : ''}>
            제품명 * {isFieldChanged('nm_material') && '✓'}
          </label>
          <input
            type="text"
            value={formData.nm_material}
            onChange={(e) => setFormData({...formData, nm_material: e.target.value})}
            className={`form-input ${isFieldChanged('nm_material') ? 'field-changed' : ''}`}
            required
          />
        </div>

        <div className="form-group">
          <label className={isFieldChanged('type') ? 'changed' : ''}>
            제품 타입 * {isFieldChanged('type') && '✓'}
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value})}
            className={`form-input ${isFieldChanged('type') ? 'field-changed' : ''}`}
            required
          >
            {Object.values(ProductType).map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className={isFieldChanged('category') ? 'changed' : ''}>
            카테고리 * {isFieldChanged('category') && '✓'}
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            className={`form-input ${isFieldChanged('category') ? 'field-changed' : ''}`}
            required
          >
            {Object.values(ProductCategory).map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className={isFieldChanged('unit') ? 'changed' : ''}>
            단위 * {isFieldChanged('unit') && '✓'}
          </label>
          <select
            value={formData.unit}
            onChange={(e) => setFormData({...formData, unit: e.target.value})}
            className={`form-input ${isFieldChanged('unit') ? 'field-changed' : ''}`}
            required
          >
            {Object.values(UnitOfMeasure).map(unit => (
              <option key={unit.value} value={unit.value}>{unit.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className={isFieldChanged('safetyStock') ? 'changed' : ''}>
            안전재고 * {isFieldChanged('safetyStock') && '✓'}
          </label>
          <input
            type="number"
            value={formData.safetyStock === null || formData.safetyStock === undefined ? '' : formData.safetyStock}
            onChange={(e) => {
              const value = e.target.value;
              // 빈 문자열이면 null로, 아니면 숫자로 변환
              setFormData({
                ...formData, 
                safetyStock: value === '' ? null : parseInt(value) || 0
              });
            }}
            onBlur={(e) => {
              // 포커스를 잃을 때 null이면 0으로 설정 (필수 필드이므로)
              if (formData.safetyStock === null || formData.safetyStock === '') {
                setFormData({...formData, safetyStock: 0});
              }
            }}
            className={`form-input ${isFieldChanged('safetyStock') ? 'field-changed' : ''}`}
            min="0"
            placeholder="0"
            required
          />
        </div>

        <div className="form-group">
          <label className={isFieldChanged('isActive') ? 'changed' : ''}>
            상태 {isFieldChanged('isActive') && '✓'}
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                checked={formData.isActive === true}
                onChange={() => setFormData({...formData, isActive: true})}
              />
              활성
            </label>
            <label>
              <input
                type="radio"
                checked={formData.isActive === false}
                onChange={() => setFormData({...formData, isActive: false})}
              />
              비활성
            </label>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label className={isFieldChanged('description') ? 'changed' : ''}>
          설명 {isFieldChanged('description') && '✓'}
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          className={`form-input ${isFieldChanged('description') ? 'field-changed' : ''}`}
          rows="3"
        />
      </div>

      <div className="form-group">
        <label className={isFieldChanged('specifications') ? 'changed' : ''}>
          사양 {isFieldChanged('specifications') && '✓'}
        </label>
        <textarea
          value={formData.specifications}
          onChange={(e) => setFormData({...formData, specifications: e.target.value})}
          className={`form-input ${isFieldChanged('specifications') ? 'field-changed' : ''}`}
          rows="3"
        />
      </div>

      <div className="form-group">
        <label className={isFieldChanged('notes') ? 'changed' : ''}>
          비고 {isFieldChanged('notes') && '✓'}
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          className={`form-input ${isFieldChanged('notes') ? 'field-changed' : ''}`}
          rows="3"
        />
      </div>

      <div className="form-buttons">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          취소
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? (
            <>
              <div className="spinner small"></div>
              처리중...
            </>
          ) : (
            <>
              <Save size={18} />
              {productId ? '수정' : '등록'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

// 제품 이력 컴포넌트
const ProductHistory = ({ productId, onClose, showToast }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [productId]);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}/history`);
      const data = await response.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast('이력 조회 실패', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleString('ko-KR');
  };

  const getActionBadgeClass = (action) => {
    switch(action) {
      case 'CREATE': return 'badge-green';
      case 'UPDATE': return 'badge-blue';
      case 'DELETE': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const getActionLabel = (action) => {
    switch(action) {
      case 'CREATE': return '생성';
      case 'UPDATE': return '수정';
      case 'DELETE': return '삭제';
      default: return action;
    }
  };

  return (
    <div className="history-modal">
      <div className="history-header">
        <h3>변경 이력</h3>
        <button onClick={onClose} className="btn-icon">
          <X size={24} />
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="history-list">
          {history.length === 0 ? (
            <p className="no-data">변경 이력이 없습니다</p>
          ) : (
            history.map((item, index) => (
              <div key={item.id || index} className="history-item">
                <div className="history-item-header">
                  <span className={`badge ${getActionBadgeClass(item.action)}`}>
                    {getActionLabel(item.action)}
                  </span>
                  <span className="history-date">
                    {formatDate(item.timestamp)}
                  </span>
                </div>
                
                {item.reason && (
                  <p className="history-reason">
                    <strong>사유:</strong> {item.reason}
                  </p>
                )}

                {item.changedFields && item.changedFields.length > 0 && (
                  <div className="changed-fields">
                    <p className="changed-fields-title">변경 내역:</p>
                    {item.changedFields.map((field, fieldIndex) => (
                      <div key={fieldIndex} className="changed-field">
                        <span className="field-name">{field.fieldName}:</span>
                        <span className="field-old">{field.oldValue || 'N/A'}</span>
                        <ArrowRight size={16} className="arrow-icon" />
                        <span className="field-new">{field.newValue || 'N/A'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// 메인 앱 컴포넌트
function App() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const handleEdit = (productId) => {
    setSelectedProductId(productId);
    setCurrentView('form');
  };

  const handleViewHistory = (productId) => {
    setSelectedProductId(productId);
    setCurrentView('history');
  };

  const handleSave = () => {
    setCurrentView('list');
    setSelectedProductId(null);
  };

  const handleCancel = () => {
    setCurrentView('list');
    setSelectedProductId(null);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <div className="header-title">
              <Package size={32} />
              <div>
                <h1>제품 관리 시스템</h1>
                <p>MES Product Management</p>
              </div>
            </div>
            {currentView === 'list' && (
              <button
                onClick={() => {
                  setSelectedProductId(null);
                  setCurrentView('form');
                }}
                className="btn btn-primary btn-large"
              >
                <Plus size={20} />
                새 제품 등록
              </button>
            )}
          </div>
        </header>

        <main className="main-content">
          {currentView === 'list' && (
            <ProductList 
              onEdit={handleEdit}
              onViewHistory={handleViewHistory}
              showToast={showToast}
            />
          )}
          {currentView === 'form' && (
            <>
              <h2 className="section-title">
                {selectedProductId ? '제품 수정' : '제품 등록'}
              </h2>
              <ProductForm 
                productId={selectedProductId}
                onSave={handleSave}
                onCancel={handleCancel}
                showToast={showToast}
              />
            </>
          )}
          {currentView === 'history' && (
            <ProductHistory 
              productId={selectedProductId}
              onClose={handleCancel}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}

export default App;