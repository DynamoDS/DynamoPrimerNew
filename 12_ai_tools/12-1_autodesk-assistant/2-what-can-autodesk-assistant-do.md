# Autodesk Assistant가 할 수 있는 일은 무엇입니까?

Autodesk Assistant는 다양한 작업을 수행할 수 있으며, 라이브러리 노드, designscript가 포함된 코드 블록 및 사용자 지정 Python 노드를 활용합니다. 또한 색상 영역과 텍스트를 사용하여 Dynamo 스크립트를 정리하고 주석을 추가할 수도 있습니다.

### 기본 리스트 관리

Autodesk Assistant는 반복적이고 번거로운 간단한 작업을 자동화하는 데 매우 유용합니다. 이 예시에서 Autodesk Assistant는 두 개의 점 리스트를 작성한 다음, 두 리스트를 2만큼 간격을 띄우고 선으로 연결합니다.
정확한 프롬프트는 다음과 같습니다. *서로 평행한 두 개의 점 집합을 일렬로 배치하고 싶어. 각 집합에는 10개의 점이 있어야 해. 그런 다음 점들을 선으로 연결하되, 연결할 점은 두 개씩 건너뛰도록 해 줘.*



### 디버깅

Autodesk Assistant는 Dynamo 스크립트에서 발생할 수 있는 경고나 오류를 디버깅하거나 해결할 수 있습니다. 다음 스크립트에서는 **List.GetItemAtIndex** 노드에 예상되는 입력 유형이 일치하지 않는 것을 확인할 수 있습니다. 



이 예시에서는 Autodesk Assistant를 사용하여 스크립트를 디버깅하고 입력 문제를 수정했습니다. 정확한 프롬프트는 다음과 같습니다. *캔버스에 표시된 경고를 수정해 줘*



Autodesk Assistant는 숫자 또는 정수를 입력해야 하는 곳에 문자열이 입력된 것을 확인하고 문제를 수정했습니다.

### 형상

Autodesk Assistant는 복잡한 형상을 작성할 수 있으며, 사용자의 요청에 최대한 부합하는 결과를 만들려고 합니다. 원하는 결과를 얻으려면 간결하게 지시하는 것이 중요합니다. 이 예시에서는 Autodesk Assistant에게 지름이 1인 구부터 시작하여 각 구의 지름이 이전 구보다 1단위씩 커지는 구 10개를 작성하도록 요청합니다. 구는 위쪽으로 올라가는 나선형으로 배치해야 합니다. 정확한 프롬프트는 다음과 같습니다. *구 10개를 만들고 싶어. 첫 번째 구의 지름은 1로 하고, 각 구의 지름은 이전 구보다 1단위씩 크게 해 줘. 구는 위쪽으로 올라가는 나선형으로 배치해 줘.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant는 여기에서 작성된 형상과 같이 요청에 최대한 부합하는 결과를 생성합니다.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant는 노드, 사용자 지정 코드 블록 및 Python 노드를 작성할 수 있지만, 별도로 지정하지 않으면 코드 블록을 우선적으로 사용합니다.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

원하는 경우 특정 방법을 우선적으로 사용하도록 스크립트를 다시 작성해 달라고 Autodesk Assistant에게 요청할 수도 있습니다.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

요청한 방식에 따라 스크립트가 다시 작성됩니다.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

다만, 특히 처음 요청할 때 일부 변수를 지정하지 않았다면 결과가 약간 달라질 수 있습니다.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

앞서 언급한 것처럼, 원하는 경우 Autodesk Assistant에게 Python 노드를 작성하도록 요청할 수도 있습니다.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant는 요청한 형식에 맞게 스크립트를 다시 작성합니다. 이 경우에도 결과가 약간 달라질 수 있습니다.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### 데이터 조작

 Autodesk Assistant는 Revit 노드를 사용하여 Dynamo 파일에 연결된 Revit 문서를 검색하고 Revit 모델에 대한 정보를 추출할 수 있습니다. 이 특정 예시에서는 샘플 Revit 프로젝트를 프로그램에 로드한 다음, Autodesk Assistant를 사용하여 해당 모델에 대한 다양한 정보를 조회합니다. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

프롬프트는 다음과 같습니다. *이 모델에서 두께가 200mm 미만인 모든 벽의 길이를 합산해 줘*. 보시다시피 Autodesk Assistant는 스크립트를 활용하여 모델에 대한 요청 정보를 수집한 다음, Autodesk Assistant 채팅 창에 결과를 표시했습니다.

![](../../.gitbook/assets/AA_Data_Results.jpg)

원하는 경우 이 스크립트를 가져다 다른 모델에도 적용할 수 있습니다.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### 검색 기능

> 1. Autodesk Assistant는 웹을 검색하여 다른 곳에 이미 존재하는 스크립트를 찾아 캔버스에 다시 작성하거나 복사할 수 있습니다.



### 실제 세계의 참고 자료

Autodesk Assistant는 인터넷에 접속할 수 있으므로, 이미 존재하는 건물이나 형태를 재현하기 위해 실제 세계의 참고 자료를 검색할 수도 있습니다. 이 예시에서는 Autodesk Assistant에게 런던의 상징적인 건축물인 거킨 빌딩(30 St Mary Axe라고도 함)과 일치하는 형상을 작성하도록 요청했습니다. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

단순화를 위해 이 프롬프트에서는 Revit 요소 전체를 작성하는 대신 기하학적 형상만 작성하도록 요청했습니다.
전체 프롬프트는 다음과 같습니다. *런던에 있는 거킨 빌딩(30 St Mary Axe라고도 함)을 재현하는 스크립트를 만들고 싶어. 일단은 형상만 작성하면 돼. 아직 Revit 요소까지 만들 필요는 없어.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

보시다시피 작성된 형상은 실제 형태와 정확히 일치하지 않으며, 올바른 방향으로 배치하려면 일부 노드를 추가해야 합니다. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

하지만 형상을 뒤집고 나니 거킨 빌딩의 형태와 어느 정도 유사해졌습니다. 특히 미세 조정을 위한 입력도 제공되므로, 거킨 빌딩임을 알아볼 수 있는 형태를 만드는 것은 어렵지 않습니다. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)