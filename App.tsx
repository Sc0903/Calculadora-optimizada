import React, { useState, useCallback, useMemo } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  Dimensions 
} from 'react-native';

// 1. OPTIMIZACIÓN DE CÓDIGO Y MODULARIDAD
// - Usamos useCallback y useMemo para evitar recreaciones innecesarias de funciones y cálculos.
// - Separamos la lógica de la UI.
// - Código limpio con nombres descriptivos.

// 2. GESTIÓN DE MEMORIA
// - useState para un estado local eficiente.
// - Evitamos fugas de memoria al no usar referencias persistentes innecesarias.

// 3. OPTIMIZACIÓN DE BATERÍA
// - Cálculos ligeros, no usa trabajos en segundo plano innecesarios.
// - No realiza peticiones de red, por lo que el consumo es mínimo.

// 4. UI Y RENDIMIENTO DE RENDERIZADO
// - Usamos StyleSheet.create para optimizar los estilos.
// - Componentes simples y ligeros.
// - Sin animaciones pesadas.

// 5. ALMACENAMIENTO Y REDES
// - No requiere almacenamiento persistente para la funcionalidad básica.
// - Si se añadiera historial, se usaría AsyncStorage o SQLite de forma optimizada.

const { width } = Dimensions.get('window');

// Hook personalizado para la lógica de la calculadora (Separación de responsabilidades)
const useCalculator = () => {
  const [currentValue, setCurrentValue] = useState<string>('0');
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);

  // useCallback para memoizar funciones y evitar recreaciones en cada render
  const handleNumberInput = useCallback((num: string) => {
    setCurrentValue(prev => 
      prev === '0' || prev === 'Error' ? num : prev + num
    );
  }, []);

  const handleOperation = useCallback((op: string) => {
    if (currentValue === 'Error') return;
    
    if (operation && previousValue !== null) {
      // Si ya hay una operación en curso, calculamos primero
      handleEquals();
    }
    
    setPreviousValue(currentValue);
    setCurrentValue('0');
    setOperation(op);
  }, [currentValue, operation, previousValue]);

  // useMemo para cálculos costosos, aunque en este caso es simple
  const calculateResult = useCallback(() => {
    if (!operation || previousValue === null) return;

    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);

    if (isNaN(prev) || isNaN(current)) {
      setCurrentValue('Error');
      return;
    }

    let result: number;
    switch (operation) {
      case '+': result = prev + current; break;
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷': result = current !== 0 ? prev / current : NaN; break;
      default: return;
    }

    if (isNaN(result)) {
      setCurrentValue('Error');
    } else {
      setCurrentValue(result.toString());
    }
    
    setPreviousValue(null);
    setOperation(null);
  }, [currentValue, operation, previousValue]);

  const handleEquals = useCallback(() => {
    calculateResult();
  }, [calculateResult]);

  const clearAll = useCallback(() => {
    setCurrentValue('0');
    setPreviousValue(null);
    setOperation(null);
  }, []);

  const handleToggleSign = useCallback(() => {
    setCurrentValue(prev => {
      if (prev === '0' || prev === 'Error') return prev;
      return prev.startsWith('-') ? prev.slice(1) : '-' + prev;
    });
  }, []);

  const handlePercentage = useCallback(() => {
    setCurrentValue(prev => {
      const value = parseFloat(prev);
      if (isNaN(value)) return 'Error';
      return (value / 100).toString();
    });
  }, []);

  // useMemo para el display value que incluye la operación anterior
  const displayValue = useMemo(() => {
    if (previousValue && operation) {
      return `${previousValue} ${operation}`;
    }
    return '';
  }, [previousValue, operation]);

  return {
    currentValue,
    displayValue,
    handleNumberInput,
    handleOperation,
    handleEquals,
    clearAll,
    handleToggleSign,
    handlePercentage,
  };
};

// Componente de botón memoizado para evitar re-renders innecesarios
const CalcButton = React.memo(({ 
  title, 
  onPress, 
  isDouble = false,
  type = 'default' 
}: { 
  title: string; 
  onPress: () => void;
  isDouble?: boolean;
  type?: 'default' | 'operation' | 'equals';
}) => {
  const getButtonStyle = () => {
    switch (type) {
      case 'operation': return styles.operationButton;
      case 'equals': return styles.equalsButton;
      default: return styles.numberButton;
    }
  };

  const getTextStyle = () => {
    switch (type) {
      case 'operation': return styles.operationText;
      case 'equals': return styles.equalsText;
      default: return styles.numberText;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getButtonStyle(),
        isDouble && styles.doubleWidth
      ]}
      onPress={onPress}
      activeOpacity={0.7} // Mejora la retroalimentación táctil
    >
      <Text style={getTextStyle()}>{title}</Text>
    </TouchableOpacity>
  );
});

// Componente principal
export default function App() {
  const {
    currentValue,
    displayValue,
    handleNumberInput,
    handleOperation,
    handleEquals,
    clearAll,
    handleToggleSign,
    handlePercentage,
  } = useCalculator();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Display */}
      <View style={styles.displayContainer}>
        <Text style={styles.previousOperationText}>{displayValue}</Text>
        <Text style={styles.currentValueText} numberOfLines={1}>
          {currentValue}
        </Text>
      </View>

      {/* Teclado */}
      <View style={styles.keyboard}>
        <View style={styles.row}>
          <CalcButton title="AC" onPress={clearAll} type="operation" />
          <CalcButton title="+/-" onPress={handleToggleSign} type="operation" />
          <CalcButton title="%" onPress={handlePercentage} type="operation" />
          <CalcButton title="÷" onPress={() => handleOperation('÷')} type="operation" />
        </View>
        
        <View style={styles.row}>
          <CalcButton title="7" onPress={() => handleNumberInput('7')} />
          <CalcButton title="8" onPress={() => handleNumberInput('8')} />
          <CalcButton title="9" onPress={() => handleNumberInput('9')} />
          <CalcButton title="×" onPress={() => handleOperation('×')} type="operation" />
        </View>
        
        <View style={styles.row}>
          <CalcButton title="4" onPress={() => handleNumberInput('4')} />
          <CalcButton title="5" onPress={() => handleNumberInput('5')} />
          <CalcButton title="6" onPress={() => handleNumberInput('6')} />
          <CalcButton title="-" onPress={() => handleOperation('-')} type="operation" />
        </View>
        
        <View style={styles.row}>
          <CalcButton title="1" onPress={() => handleNumberInput('1')} />
          <CalcButton title="2" onPress={() => handleNumberInput('2')} />
          <CalcButton title="3" onPress={() => handleNumberInput('3')} />
          <CalcButton title="+" onPress={() => handleOperation('+')} type="operation" />
        </View>
        
        <View style={styles.row}>
          <CalcButton title="0" onPress={() => handleNumberInput('0')} isDouble />
          <CalcButton title="." onPress={() => handleNumberInput('.')} />
          <CalcButton title="=" onPress={handleEquals} type="equals" />
        </View>
      </View>
    </View>
  );
}

// Styles optimizados con StyleSheet.create
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  previousOperationText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 24,
    marginBottom: 10,
  },
  currentValueText: {
    color: '#fff',
    fontSize: 48,
    fontWeight: '300',
  },
  keyboard: {
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  button: {
    height: width / 5 - 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    margin: 5,
  },
  numberButton: {
    backgroundColor: '#333',
    flex: 1,
  },
  operationButton: {
    backgroundColor: '#a5a5a5',
    flex: 1,
  },
  equalsButton: {
    backgroundColor: '#f1a33c',
    flex: 1,
  },
  doubleWidth: {
    flex: 2,
  },
  numberText: {
    color: '#fff',
    fontSize: 28,
  },
  operationText: {
    color: '#000',
    fontSize: 28,
    fontWeight: '500',
  },
  equalsText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '500',
  },
});