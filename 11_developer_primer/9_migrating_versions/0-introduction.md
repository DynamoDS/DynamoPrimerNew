# Python3 작업

### 소개 <a href="#introduction" id="introduction"></a>

[Dynamo 4.0 릴리즈](https://dynamobim.org/dynamo-core-4-0-release/)에서 Dynamo 팀은 Dynamo_PythonNet3가 CPython 3.11 및 Python.NET v3 라이브러리를 기준으로 하는 새로운 Dynamo용 Python 엔진이라는 사실을 공유했습니다. 이러한 변경 사항은 Dynamo에서 Python 스크립팅의 지속적인 발전에서 중요한 과정입니다. PythonNet3의 도입은 이전 CPython3 구현(PythonNet 2.5 기반)과 비교하여 주목할 만한 변화입니다. 후자는 .NET 에코시스템 내에서 유연성이 부족해 불편할 수 있지만, PythonNet3는 이러한 한계를 효과적으로 보완합니다.

이 새로운 엔진은 두 환경을 통합하는 어려운 과제를 성공적으로 해결합니다. IronPython에 버금가는 상호 운용성을 제공하는 동시에, 최종적으로 최신 Python 에코시스템과 강력한 C 기반 라이브러리(NumPy, Pandas 등)를 활용할 수 있도록 지원합니다.

여전히 IronPython 2.7에 의존하고 있는 개발자라면 이제 마이그레이션할 때가 되었습니다. PythonNet3의 기술적 이점 외에도 이전 엔진을 계속 사용하면 실질적인 위험이 따릅니다.

* 기술적 노후화: Python 2.7의 제품 수명이 종료됨에 따라 더 이상 유지 관리되지 않습니다.
* 보안: 결코 패치되지 않는 알려진 취약성(예: urllib2)이 있습니다.
* 제한 사항: 최신 PyPI 패키지를 전혀 사용할 수 없습니다.
* 미래의 불확실성: 향후 .NET 버전(9+)과의 호환성이 점점 불확실해지고 있습니다.

주요 변경 사항, PythonNet3 채택에 따른 이점 및 일반적인 마이그레이션 장애 요인에 대한 해결 방법은 아래에 자세히 설명되어 있습니다.

추가 권장 자료는 Trygve Wastvedt의 [이전 블로그 게시물](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/)입니다.

따라서 다음 마이그레이션이 다음과 같이 수행되었습니다.

IronPython2 -> IronPython3 -> PythonNet3

![분산](../../.gitbook/assets/distribution.gif)

| **기능**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x(별칭 CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| 주요 개념 | .NET에서 Python 구현(DLR 사용)|.NET에서 Python 구현(DLR 사용)| CPython에 대한 게이트웨이 | CPython에 대한 게이트웨이  |
| Python 버전| Python 2.7 | Python 3.4(현재)  | Python 2.7, Python 3.5 - 3.9  | Python 3.7+(최신) |
| .NET 지원|  .NET Framework 및 .Net Core/.NET 6/7/8 향후 버전의 .NET과의 호환성이 불확실함 | .NET Framework 및 .NET Core/.NET 5+ |.NET Framework(주요)  | .NET Framework 및 .NET Core/.NET 5+  |
| 라이브러리 호환성     |**약함**. C 확장을 사용하는 Python 라이브러리와 호환되지 않습니다.|**약함**. 기본 제한 사항이 v2.7과 동일합니다.| **우수함**. 전체 CPython 에코시스템에 액세스할 수 있습니다.| **우수함**. 전체 최신 PyPI 에코시스템(NumPy, Pandas 등)에 대한 액세스 
| 성능     | 순수 .NET 상호 운용성에 적합 |순수 .NET 상호 운용성에 적합   | CPython에 따라 다릅니다. 호출 시 약간의 오버헤드가 발생합니다. |CPython에 따라 다릅니다. 호출 시 약간의 오버헤드가 발생하지만 고도로 최적화됨 |
| Python 프로젝트의 상태     |**사용되지 않음**. 더 이상 적극적으로 유지 관리되지 않습니다. |**활성**. IronPython을 선택하는 경우 최신 및 권장 버전 |**사용되지 않음**. 버전 3.x로 대체되었습니다. | **활성**. Python/.NET 상호 운용성의 업계 표준입니다.|

### 이전 CPython3 엔진에서 관찰한 내용
이전 CPython3 엔진은 PythonNet 2.5를 기준으로 하며 다음과 같은 몇 가지 제한 사항과 단점이 있었습니다.

1. **비용이 많이 드는 .NET 컬렉션 변환:** 엔진이 .NET 컬렉션을 기본 Python 목록으로 자동 및 암시적으로 변환했습니다. 이 접근 방식은 데이터의 전체 복사로 인해 성능 저하를 가져왔습니다. 또한 Python 리스트에 대한 변경 사항이 원래 .NET 객체에 반영되지 않았습니다.
2. **.NET 클래스 인터페이스 구현의 어려움:** CPython3(PythonNet 2.5)에서는 .NET 클래스 인터페이스를 쉽게 사용할 수 없었습니다.
3. **메서드 오버로드 문제**
4. **이항 및 단항 산술 연산자** C# 연산자 메서드에서는 고려되지 않음
5. **반복 버그**: 버그로 인해 .NET 클래스의 모든 인스턴스가 Iterable로 간주되었으며, 최신 버전에서는 이 문제가 해결되었습니다.
