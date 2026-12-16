# Node Help

Every node in Dynamo has a job, but the name on the node doesn't always tell you everything. What does each input expect? What comes out? What does the node look like in a real graph?

Node help answers those questions without leaving Dynamo. It's built-in documentation for each node, shown in a panel called the **Documentation Browser**. For most out-of-the-box nodes, node help also includes a longer explanation and an example graph you can add to your workspace.

{% hint style="info" %}
Looking for the Dynamo Dictionary? Node help is where that per-node documentation lives now, inside Dynamo.
{% endhint %}

## Open Node Help

There are two ways to open help for a node:

* Right-click the node and choose **Help...**.
* Select the node and press **F1**.

<figure><img src="../.gitbook/assets/node-help-context-menu.jpg" alt="The right-click menu of a Circle.ByCenterPointRadius node, with Help... and the F1 shortcut at the bottom of the menu."><figcaption><p>Right-click a node and choose Help..., or select it and press F1.</p></figcaption></figure>

The Documentation Browser opens on the right side of the window. It stays open while you work, so you can keep it beside your graph. To see help for a different node, select that node and press **F1** again.

<figure><img src="../.gitbook/assets/node-help-documentation-browser.jpg" alt="Dynamo with a Circle.ByCenterPointRadius node in the workspace and its node help open in the Documentation Browser panel on the right."><figcaption><p>Node help opens in the Documentation Browser, next to your graph.</p></figcaption></figure>

## What's on a Node Help Page

Let's walk through the help page for **Circle.ByCenterPointRadius**, from top to bottom.

<figure><img src="../.gitbook/assets/node-help-node-information.jpg" alt="The top of the node help page for Circle.ByCenterPointRadius, showing the node name, its full name, its library location, and the Node Information section with Description, In Depth, and Example File."><figcaption><p>The top of a node help page.</p></figcaption></figure>

The page starts with three lines that identify the node:

1. The node name, as it appears on the node.
2. The full name of the node, including its namespace. This is useful when two nodes share a short name.
3. Where the node lives in the library. Here, that's **Geometry** > **Curves** > **Circle**.

Next is the **Node Information** section:

* **Description** is the same short description you see when you hover over the node. Below it is the node's signature, which lists each input with its type and default value, followed by the output type.
* **In Depth** explains what the node does in more detail, and describes the example that follows.
* **Example File** shows an image of a small graph that uses the node.

Finally, the **Inputs and Outputs** section lists each input and output in a table. For each input, you'll see its name, type, description, and default value. For each output, you'll see its name, description, and data type.

<figure><img src="../.gitbook/assets/node-help-inputs-and-outputs.jpg" alt="The Inputs and Outputs section for Circle.ByCenterPointRadius. The centerPoint input is a Point that defaults to Point.ByCoordinates(0, 0, 0). The radius input is a double that defaults to 1. The output is a Circle."><figcaption><p>Inputs and Outputs lists what the node expects and what it returns.</p></figcaption></figure>

Default values tell you what the node uses when an input isn't connected. For example, if you leave the _radius_ input of **Circle.ByCenterPointRadius** empty, the node draws a circle with a radius of 1.

## Add the Example to Your Workspace

Reading about a node is helpful. Trying it is even better. The example image has four buttons along its right edge:

* **Zoom in** and **Zoom out** change the size of the image.
* **Zoom to fit** fits the whole example in the image area.
* **Add to workspace**, at the bottom, adds the example graph to your workspace.

<figure><img src="../.gitbook/assets/node-help-example-file.jpg" alt="The Example File image for Circle.ByCenterPointRadius. A code block, a Point.ByCoordinates node, and a number slider feed the circle node. Zoom in, Zoom out, Zoom to fit, and Add to workspace buttons run down the right edge."><figcaption><p>Use the bottom button to add the example graph to your workspace.</p></figcaption></figure>

When you choose **Add to workspace**, Dynamo adds the example nodes as a group. The group's title is the node's full name, with the subtitle "Inserted Dynamo graph."

<figure><img src="../.gitbook/assets/node-help-inserted-example.jpg" alt="The example graph added to the workspace as a group titled Autodesk.DesignScript.Geometry.Circle.ByCenterPointRadius. The run mode at the bottom left is set to Manual, next to a Run button."><figcaption><p>The example is added as a group, and the run mode changes to Manual.</p></figcaption></figure>

{% hint style="warning" %}
Adding an example changes the run mode to **Manual**. This keeps the new nodes from running before you're ready. Choose **Run** when you want to see the result.
{% endhint %}

Now the example is yours to explore. Change the values, swap nodes, and see what happens. Once you understand how the node behaves, move it into your own graph.

## Node Help for Packages

Node help isn't only for out-of-the-box nodes. Package authors can write their own help pages in Markdown and ship them in the package's `doc` folder. When you open help for a node from one of those packages, the Documentation Browser shows that author's page.

If a node has no extra documentation, its help page still shows the information Dynamo knows about it, such as its description, inputs, and outputs.

To write help for your own package nodes, see [Advanced Dynamo Node Customization](../11_developer_primer/3_developing_for_dynamo/7-advanced-dynamo-node-customisation.md).

## A Bit of History

The Documentation Browser first appeared in Dynamo 2.6. [Dynamo 2.11](https://dynamobim.org/dynamo-core-2-11-release/) added per-node documentation, so you could open help from a node and package authors could add their own pages. Since then, in-depth help with example graphs has been added for more than 1,000 out-of-the-box nodes, in 14 languages.

Now that you know where to find help, you can explore any node with confidence. Whenever a node surprises you, select it and press **F1**.
